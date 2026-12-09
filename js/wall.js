// Evidence Board: an investigation wall. Cards for records, people, places, photos and your own notes,
// tied with string. Strings can be labelled (same person, contradicts…). Picking a card shows what it
// is connected to and suggests strings to cross-referenced cards; Leads lists records the wall points
// at but does not hold yet; the timeline puts the dated cards in order.
// Theories (js/data/extras.js) are confirmed by strings between the right records, as before.
// Saved in progress: pins [{id,x,y}], links [[a,b]], tags {pairKey:tag}, wnotes {noteId:text}.
// Loaded after js/extras.js; uses helpers from later scripts only when called.

const WALL_MAX = 24;
const WALL_TAGS = [
  ['', 'String', ''],
  ['person', 'Same person', '#e0a63c'],
  ['place', 'Same place', '#59b37a'],
  ['time', 'Same time', '#c9c3b8'],
  ['object', 'Same object', '#b989e0'],
  ['contra', 'Contradicts', '#f2d94e'],
  ['cause', 'Led to', '#e0703c'],
  ['cover', 'Cover-up', '#9aa5ab']
];
let boardSel = null,
  boardDrag = null,
  wallTab = 'questions',
  wallMenu = null,
  wallHints = true;
Object.assign(progress, { tags: {}, wnotes: {}, wev: {}, cases: {} }, { ...progress });
// Evidence cards: a door swipe, a call, a statement or a radar track, pinned as a snapshot of what you saw.
const EV_KINDS = { swipe: 'DOOR SWIPE', call: 'CALL', stmt: 'STATEMENT', track: 'RADAR TRACK', field: 'FIELD NOTE' };
function pinEvidence(k, label, sub, date, ref) {
  const id = 'ev:' + hash(k + '|' + label + '|' + sub).toString(36);
  progress.wev[id] = progress.wev[id] || { k, label, sub, date, ref };
  if (pinItem(id)) toast('PINNED ' + EV_KINDS[k] + ' TO EVIDENCE BOARD');
}
const linkKey = (a, b) => [a, b].sort().join('|');
const hasLink = (a, b) => progress.links.some(([x, y]) => linkKey(x, y) === linkKey(a, b));

// ---------- what a card is ----------
function wallItem(id) {
  if (id.startsWith('person:')) {
    const p = typeof person === 'function' && person(id.slice(7));
    return (
      p && {
        kind: 'person',
        id,
        label: p.name,
        sub: p.role,
        meta: p.desk + ' · ' + p.site,
        open: `data-person="${p.id}"`
      }
    );
  }
  if (id.startsWith('place:')) {
    const g = glossary.find(x => x[1] === 'PLACE' && x[0] === id.slice(6));
    return g && { kind: 'place', id, label: g[2], sub: g[3], meta: 'PLACE', open: `data-guide="names"` };
  }
  if (id.startsWith('photo:')) {
    const k = id.slice(6),
      src = pic(k),
      m = typeof photoMeta !== 'undefined' && photoMeta[k];
    return (
      src && {
        kind: 'photo',
        id,
        label: m ? m[0] : k.toUpperCase(),
        sub: m ? m[1] : 'Archive still',
        img: src,
        meta: 'PHOTO',
        open: `data-photo="${esc(k)}"`,
        date: photoDate(k)
      }
    );
  }
  if (id.startsWith('note:'))
    return { kind: 'note', id, label: 'Note', sub: progress.wnotes[id] || '', meta: 'YOUR NOTE' };
  if (id.startsWith('ev:')) {
    const v = progress.wev[id];
    return v && { kind: 'ev', id, label: v.label, sub: v.sub, meta: EV_KINDS[v.k], date: v.date, ek: v.k, ref: v.ref };
  }
  const f = typeof findFile === 'function' && findFile(id);
  if (!f) return null;
  const m = marking(f),
    ph = (f.photos || (f.photo ? [f.photo] : []))[0];
  return {
    kind: 'record',
    id,
    label: f.title,
    sub: docType(f)[0],
    meta: f.id,
    cls: m.css,
    portion: m.portion,
    img: ph ? pic(ph) : '',
    open: `data-file="${esc(f.id)}"`,
    date: f.date,
    f
  };
}
const photoDate = k => {
  const f = data.find(x => (x.photos || []).includes(k) || x.photo === k);
  return f ? f.date : '';
};
const recText = f => [f.title, f.subject, f.body, f.evidence, f.assessment, f.lore || ''].join(' ');
// why two cards might belong together (a suggested string), or ''
function wallReason(a, b) {
  const A = wallItem(a),
    B = wallItem(b);
  if (!A || !B) return '';
  if (A.kind !== 'record' && B.kind === 'record') return wallReason(b, a);
  if (A.kind === 'record' && B.kind === 'record') {
    const ra = crossLinks[a] || A.f.related || [],
      rb = crossLinks[b] || B.f.related || [];
    return ra.includes(b) || rb.includes(a) ? 'Cross-referenced' : '';
  }
  if (A.kind === 'record' && B.kind === 'person') {
    const p = person(b.slice(7));
    if (p.pr === a) return 'Personnel file';
    return typeof mentions === 'function' && mentions(p).some(f => f.id === a) ? 'Named in the record' : '';
  }
  if (A.kind === 'record' && B.kind === 'place') {
    const g = glossary.find(x => x[0] === b.slice(6));
    return new RegExp(reEsc(g[0]), 'i').test(recText(A.f)) ? 'Mentions the place' : '';
  }
  if (A.kind === 'record' && B.kind === 'photo') {
    const k = b.slice(6);
    return (A.f.photos || []).includes(k) || A.f.photo === k ? 'Photo from the record' : '';
  }
  if (A.kind === 'person' && B.kind === 'person') {
    const p = person(a.slice(7)),
      q = person(b.slice(7));
    return p.boss === q.id || q.boss === p.id ? 'Reports to' : p.desk === q.desk ? 'Same desk' : '';
  }
  return '';
}

// ---------- pin and unpin ----------
// empty board: the first record of each open question, then what you read last
function boardStarters() {
  const open = theories.filter(t => !progress.theories.includes(t.id)).map(t => t.links[0][0]),
    recent = progress.seen.slice(-3).reverse();
  return [...new Set([...open, ...recent])].filter(id => findFile(id)).slice(0, 5);
}
function pinItem(id, quiet) {
  if (progress.pins.some(p => p.id === id)) {
    if (!quiet) toast('Already on the board.');
    return false;
  }
  if (progress.pins.length >= WALL_MAX) {
    toast('The board is full. Unpin a card first.');
    return false;
  }
  progress.pins.push({ id, ...freeSpot() });
  save();
  refreshApp('board');
  return true;
}
// the first empty place on a 5 × 3 grid, then a grid offset between those
function freeSpot() {
  const cells = [];
  for (const [ox, oy] of [
    [0, 0],
    [10, 16]
  ])
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) cells.push({ x: 11 + c * 19.5 + ox, y: 17 + r * 32 + oy });
  return (
    cells.find(s => !progress.pins.some(p => Math.abs(p.x - s.x) < 9 && Math.abs(p.y - s.y) < 14)) || {
      x: 20 + Math.random() * 60,
      y: 20 + Math.random() * 60
    }
  );
}
function pinRecord(id, quiet) {
  id = String(id || '').trim();
  const f = findFile(/^0x/i.test(id) ? id.toLowerCase() : id.toUpperCase());
  if (!f) {
    toast('No record with that ID.');
    return;
  }
  if (!pinItem(f.id, quiet)) return;
  toast('PINNED ' + f.id + ' TO EVIDENCE BOARD');
  document.querySelectorAll(`[data-xa="pin"][data-id="${f.id}"]`).forEach(b => {
    b.textContent = 'Pinned ✓';
    b.disabled = true;
  });
}
function unpin(id) {
  progress.pins = progress.pins.filter(p => p.id !== id);
  progress.links = progress.links.filter(l => !l.includes(id));
  for (const k of Object.keys(progress.tags)) if (k.split('|').includes(id)) delete progress.tags[k];
  if (id.startsWith('note:')) delete progress.wnotes[id];
  if (id.startsWith('ev:')) delete progress.wev[id];
  if (boardSel === id) boardSel = null;
  save();
  refreshApp('board');
}
function toggleLink(a, b) {
  if (hasLink(a, b)) {
    progress.links = progress.links.filter(([x, y]) => linkKey(x, y) !== linkKey(a, b));
    delete progress.tags[linkKey(a, b)];
  } else progress.links.push([a, b]);
  save();
  for (const t of theories)
    if (!progress.theories.includes(t.id) && t.links.every(([x, y]) => hasLink(x, y))) {
      progress.theories.push(t.id);
      save();
      toast('THEORY CONFIRMED: ' + t.name.toUpperCase());
      pushAlert('EVIDENCE BOARD', 'Theory confirmed: ' + t.name);
      storyEvent('theory:' + t.id);
      checkRank();
    }
}

// ---------- drawing ----------
function boardLayout() {
  // phone: cards in two columns; desktop: where the player put them
  if (!isPhone()) return { h: null, pos: progress.pins.map(p => [p.x, p.y]) };
  const rows = Math.max(2, Math.ceil(progress.pins.length / 2)),
    H = rows * 132;
  return { h: H, pos: progress.pins.map((p, i) => [i % 2 ? 73 : 27, ((Math.floor(i / 2) * 132 + 66) / H) * 100]) };
}
// a string sags a little under its own weight
function sag(A, B) {
  const mx = (A[0] + B[0]) / 2,
    my = (A[1] + B[1]) / 2,
    d = Math.hypot(B[0] - A[0], B[1] - A[1]);
  return [mx, my + Math.min(9, d * 0.14)];
}
let wallH = 430; // board height in px, measured after drawing; strings end at the pins, near the top of each card
const tack = ([x, y]) => [x, y - Math.min(20, ((isPhone() ? 52 : 58) / wallH) * 100)];
function stringsHtml(at0) {
  const at = Object.fromEntries(Object.entries(at0).map(([k, v]) => [k, tack(v)]));
  const tagOf = (a, b) => progress.tags[linkKey(a, b)] || '',
    col = t => (WALL_TAGS.find(x => x[0] === t) || WALL_TAGS[0])[2];
  const paths = progress.links
    .filter(([a, b]) => at[a] && at[b])
    .map(([a, b]) => {
      const A = at[a],
        B = at[b],
        C = sag(A, B),
        t = tagOf(a, b);
      return `<path class="str${t ? ' t-' + t : ''}${boardSel && (a === boardSel || b === boardSel) ? ' hot' : ''}" d="M${A[0]} ${A[1]} Q${C[0]} ${C[1]} ${B[0]} ${B[1]}"${t ? ` style="stroke:${col(t)}"` : ''}/>`;
    })
    .join('');
  // suggested strings from the picked card
  const ghosts =
    boardSel && at[boardSel] && wallHints
      ? Object.keys(at)
          .filter(k => k !== boardSel && !hasLink(k, boardSel) && wallReason(boardSel, k))
          .map(k => {
            const A = at[boardSel],
              B = at[k],
              C = sag(A, B);
            return `<path class="ghost" d="M${A[0]} ${A[1]} Q${C[0]} ${C[1]} ${B[0]} ${B[1]}"/>`;
          })
          .join('')
      : '';
  const tags = progress.links
    .filter(([a, b]) => at[a] && at[b])
    .map(([a, b]) => {
      const A = at[a],
        B = at[b],
        C = sag(A, B),
        x = (A[0] + 2 * C[0] + B[0]) / 4,
        y = (A[1] + 2 * C[1] + B[1]) / 4,
        t = tagOf(a, b),
        n = WALL_TAGS.find(z => z[0] === t) || WALL_TAGS[0];
      return `<button class="str-tag${t ? ' set' : ''}" data-wstr="${esc(linkKey(a, b))}" style="left:${x}%;top:${y}%;${t ? `--c:${n[2]}` : ''}" title="Label this string">${t ? esc(n[1]) : '＋'}</button>`;
    })
    .join('');
  return { svg: `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${ghosts}${paths}</svg>`, tags };
}
// after the board is drawn: measure it and redraw the strings if the guess was off
function fixStrings() {
  const b = windows.get('board')?.querySelector('.board');
  if (!b) return;
  const h = b.clientHeight;
  if (!h || Math.abs(h - wallH) < 8) return;
  wallH = h;
  const L = boardLayout(),
    S = stringsHtml(Object.fromEntries(progress.pins.map((p, i) => [p.id, L.pos[i]])));
  b.querySelector('svg').outerHTML = S.svg;
  b.querySelectorAll('.str-tag').forEach(t => t.remove());
  b.insertAdjacentHTML('beforeend', S.tags);
}
function cardHtml(it, [x, y]) {
  const sel = boardSel === it.id,
    rel =
      boardSel && boardSel !== it.id
        ? hasLink(boardSel, it.id)
          ? ' tied'
          : wallReason(boardSel, it.id) && wallHints
            ? ' hint'
            : ''
        : '';
  const btns = `<div class="bcard-btns">${it.open ? `<button ${it.open} title="Open">Open</button>` : ''}<button data-xa="unpin" data-id="${esc(it.id)}" title="Unpin" aria-label="Unpin">✕</button></div>`;
  const pos = `style="left:${x}%;top:${y}%"`;
  if (it.kind === 'note')
    return `<div class="bcard k-note${sel ? ' sel' : ''}${rel}" data-pin="${esc(it.id)}" ${pos}><i class="tack"></i><textarea class="wnote" data-wnote="${esc(it.id)}" placeholder="Write a note…" aria-label="Note">${esc(it.sub)}</textarea>${btns}</div>`;
  const pic2 = it.img ? `<span class="bc-img" style="background-image:url('${it.img}')"></span>` : '';
  const head =
    it.kind === 'record'
      ? `<b class="bc-id"><i class="cls-${it.cls}">${esc(it.portion.slice(1, -1))}</i>${esc(it.id)}</b>`
      : `<b class="bc-id">${esc(it.meta)}</b>`;
  return `<div class="bcard k-${it.kind}${sel ? ' sel' : ''}${rel}" data-pin="${esc(it.id)}" ${pos}><i class="tack"></i>${
    it.kind === 'person'
      ? `<span class="bc-face${portraits.includes(it.id.slice(7)) ? ' photo' : ''}"${faceStyle(it.id.slice(7))}>${esc(
          it.label
            .replace(/^(Dr\.|Cmdr\.)\s*/, '')
            .split(' ')
            .map(s => s[0])
            .join('')
            .slice(0, 2)
        )}</span>`
      : ''
  }${it.kind === 'photo' ? pic2 : ''}${head}<span class="bc-t">${esc(it.label)}</span><small>${esc(['record', 'person', 'ev'].includes(it.kind) ? it.sub : '')}</small>${it.kind === 'record' ? pic2 : ''}${btns}</div>`;
}
function boardApp() {
  const L = boardLayout(),
    items = progress.pins.map((p, i) => [wallItem(p.id), L.pos[i]]).filter(([it]) => it),
    at = Object.fromEntries(items.map(([it, xy]) => [it.id, xy]));
  const S = stringsHtml(at);
  const tools = `<div class="wall-tools"><form class="board-add"><input class="address" placeholder="Pin a record ID, e.g. UA-013" aria-label="Record ID to pin"><button class="action">Pin</button></form><button data-wall="note">＋ Note</button><button data-wall="tidy" title="Arrange the cards in a grid">Tidy</button><label class="wall-chk"><input type="checkbox" data-wall="hints"${wallHints ? ' checked' : ''}> Suggest strings</label><span class="wall-sp"></span><span class="muted">${items.length}/${WALL_MAX} cards · ${progress.links.length} string${progress.links.length === 1 ? '' : 's'} · ${progress.theories.length}/${theories.length} theories</span></div>`;
  const wall = `<div class="board${boardSel ? ' picking' : ''}"${L.h ? ` style="height:${L.h}px"` : ''}>${S.svg}${items.map(([it, xy]) => cardHtml(it, xy)).join('')}${S.tags}${
    items.length
      ? ''
      : `<p class="board-empty"><span>The board is empty.<br>Pin records with <b>Pin to board</b>, or add people, places, photos and notes from <b>Add</b>.<br><br>Good first cards:<span class="be-picks">${boardStarters()
          .map(id => `<button data-wpin="${id}">${id} <small>${esc(findFile(id).title)}</small></button>`)
          .join('')}</span></span></p>`
  }${wallMenu ? tagMenu() : ''}</div>`;
  requestAnimationFrame(fixStrings);
  return `<div class="wall-app"><div class="wall-main">${tools}${wall}${timelineHtml(items)}</div><aside class="wall-side">${pickedHtml()}<div class="wall-tabs">${[
    ['questions', 'Questions'],
    ['leads', 'Leads'],
    ['case', 'Case' + (boardCases.filter(caseOpen).some(c => progress.cases[c.id]?.ok !== 'yes') ? ' •' : '')],
    ['add', 'Add']
  ]
    .map(([k, n]) => `<button data-wtabk="${k}" class="${wallTab === k ? 'on' : ''}">${n}</button>`)
    .join(
      ''
    )}</div>${wallTab === 'leads' ? leadsHtml() : wallTab === 'add' ? addHtml() : wallTab === 'case' ? casesHtml() : questionsHtml()}</aside></div>`;
}
function tagMenu() {
  const [a, b] = wallMenu.split('|'),
    at = boardLayout(),
    i = progress.pins.findIndex(p => p.id === a),
    j = progress.pins.findIndex(p => p.id === b);
  if (i < 0 || j < 0) return '';
  const A = at.pos[i],
    B = at.pos[j],
    C = sag(A, B),
    x = (A[0] + 2 * C[0] + B[0]) / 4,
    y = (A[1] + 2 * C[1] + B[1]) / 4,
    cur = progress.tags[wallMenu] || '';
  return `<div class="tag-menu" style="left:${Math.min(80, Math.max(12, x))}%;top:${Math.min(70, y)}%">${WALL_TAGS.map(([k, n, c]) => `<button data-wtag="${k}" class="${cur === k ? 'on' : ''}"><i style="background:${c || '#c43c3c'}"></i>${esc(n)}</button>`).join('')}<button data-wtag="cut" class="cut">✂ Cut string</button></div>`;
}
function timelineHtml(items) {
  const d = items
    .filter(([it]) => it.date)
    .map(([it]) => it)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  if (d.length < 2)
    return `<div class="wall-time empty"><span class="muted small">TIMELINE · pin two or more dated cards to put them in order.</span></div>`;
  let prev = '';
  const out = d
    .map(it => {
      const y = +it.date.slice(0, 4),
        gap = prev ? y - +prev.slice(0, 4) : 0;
      prev = it.date;
      return `${gap >= 2 ? `<span class="tl-gap">${gap} yrs</span>` : ''}<button class="tl-item${boardSel === it.id ? ' on' : ''}" data-wpick="${esc(it.id)}"><small>${esc(it.date)}</small><b>${esc(it.kind === 'record' ? it.id : it.label)}</b></button>`;
    })
    .join('');
  return `<div class="wall-time"><span class="tl-h">TIMELINE</span><div class="tl-row">${out}<span class="tl-now"><small>NOW</small><b>2031-01-28</b></span></div></div>`;
}
function pickedHtml() {
  if (!boardSel)
    return `<div class="wb-pick none"><b>Pick a card</b><p class="muted small">Tap a card to see what it is tied to and what it might connect to. Tap a second card to tie a string; tap a tied pair again to cut it. Double-tap to open.</p></div>`;
  const it = wallItem(boardSel);
  if (!it) return '';
  const pinned = progress.pins.map(p => p.id).filter(k => k !== boardSel),
    tied = pinned.filter(k => hasLink(k, boardSel)),
    sug = pinned.filter(k => !hasLink(k, boardSel) && wallReason(boardSel, k));
  const nm = k => {
    const x = wallItem(k);
    return x ? (x.kind === 'record' ? x.id + ' · ' + x.label : x.label) : k;
  };
  return `<div class="wb-pick"><div class="label">${esc(it.kind.toUpperCase())} · PICKED</div><b>${esc(it.kind === 'record' ? it.id + ' — ' + it.label : it.label)}</b>${it.kind !== 'note' ? `<p class="muted small">${esc(it.sub)}</p>` : ''}
 ${
   tied.length
     ? `<h4>Tied to</h4>${tied
         .map(k => {
           const t = progress.tags[linkKey(k, boardSel)];
           return `<button class="wp-row" data-wpick="${esc(k)}"><span>${esc(nm(k))}</span>${t ? `<em>${esc(WALL_TAGS.find(x => x[0] === t)[1])}</em>` : ''}</button>`;
         })
         .join('')}`
     : ''
 }
 ${sug.length ? `<h4>Might connect to</h4>${sug.map(k => `<div class="wp-row sug"><span>${esc(nm(k))}<small>${esc(wallReason(boardSel, k))}</small></span><button data-wtie="${esc(k)}">Tie</button></div>`).join('')}` : ''}
 ${!tied.length && !sug.length ? '<p class="muted small">Nothing on the board is tied to this yet.</p>' : ''}<button class="wp-done" data-wpick="">Done</button></div>`;
}
function questionsHtml() {
  return `<div class="wall-q">${theories
    .map(t => {
      const done = progress.theories.includes(t.id),
        got = t.links.filter(([x, y]) => hasLink(x, y)).length;
      return `<div class="theory${done ? ' done' : ''}"><b>${done ? '✓ ' + esc(t.name) : esc(t.ask)}</b>${done ? `<small>${esc(t.ask)}</small>` : `<small>${got} of ${t.links.length} strings in place</small><span class="case-bar"><i style="width:${(got / t.links.length) * 100}%"></i></span>`}</div>`;
    })
    .join('')}
 <p class="muted small">A question is answered when the right records are tied together. Labels on strings are for you; they do not change the answer.</p></div>`;
}
// records the wall points at that are not on it yet
function leadsHtml() {
  const on = new Set(progress.pins.map(p => p.id)),
    score = {};
  for (const p of progress.pins) {
    const it = wallItem(p.id);
    if (!it || it.kind !== 'record') continue;
    for (const r of crossLinks[p.id] || it.f.related || [])
      if (!on.has(r) && findFile(r)) (score[r] = score[r] || []).push(p.id);
  }
  const list = Object.entries(score)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .slice(0, 14);
  if (!list.length)
    return '<p class="muted small wall-pad">No leads yet. Pin a record and its cross-references show up here.</p>';
  return `<div class="wall-leads">${list
    .map(([r, from]) => {
      const f = findFile(r);
      return `<div class="lead"><div><b>${esc(r)}</b> ${esc(f.title)}<small>Cited by ${from.map(esc).join(', ')}${progress.seen.includes(r) ? '' : ' · not read yet'}</small></div><button data-file="${esc(r)}" title="Open">Open</button><button data-xa="pin" data-id="${esc(r)}">Pin</button></div>`;
    })
    .join('')}</div>`;
}
function addHtml() {
  const on = new Set(progress.pins.map(p => p.id)),
    opt = (v, n) => `<option value="${esc(v)}"${on.has(v) ? ' disabled' : ''}>${esc(n)}</option>`;
  const ppl = (typeof visiblePeople === 'function' ? visiblePeople() : people).filter(p => !p.self);
  const places = glossary.filter(x => x[1] === 'PLACE');
  const photos = [
    ...new Set(
      data
        .flatMap(f => f.photos || (f.photo ? [f.photo] : []))
        .filter(k =>
          progress.seen.some(id => {
            const f = findFile(id);
            return f && ((f.photos || []).includes(k) || f.photo === k);
          })
        )
    )
  ].slice(0, 40);
  return `<div class="wall-add"><p class="muted small">Records: type an ID in the box above the board, or press Pin to board in any record.</p>
 <div class="wa-row"><label>Person</label><select data-wadd="person"><option value="">Choose…</option>${ppl.map(p => opt('person:' + p.id, p.name + ' · ' + p.desk)).join('')}</select></div>
 <div class="wa-row"><label>Place</label><select data-wadd="place"><option value="">Choose…</option>${places.map(g => opt('place:' + g[0], g[2])).join('')}</select></div>
 <div class="wa-row"><label>Photo</label><select data-wadd="photo"><option value="">${photos.length ? 'Choose…' : 'Read records with photos first'}</option>${photos.map(k => opt('photo:' + k, typeof photoMeta !== 'undefined' && photoMeta[k] ? photoMeta[k][0] : k)).join('')}</select></div>
 <div class="wa-row"><label>Note</label><button class="action" data-wall="note">＋ Add a sticky note</button></div>
 <p class="muted small">You can also pin from a dossier in the Personnel Directory or from the photo viewer.</p></div>`;
}
// ---------- present your case to the Independent Review ----------
const caseOpen = c => !c.stage || stage() >= c.stage;
const caseKey = id => (id.startsWith('ev:') ? (progress.wev[id]?.ref ? 'ref:' + progress.wev[id].ref : id) : id);
const CASE_WAIT = 60000; // a rejected case can be presented again after a minute
function casesHtml() {
  const cards = progress.pins.map(p => wallItem(p.id)).filter(Boolean);
  const nm = it => (it.kind === 'record' ? it.id + ' · ' + it.label : (it.meta ? it.meta + ' · ' : '') + it.label);
  return `<div class="wall-case"><p class="muted small">H. Arendt takes conclusions, not hunches. Choose an answer and cite up to four cards from your board that prove it. A wrong answer is on your record.</p>${boardCases
    .filter(caseOpen)
    .map(c => {
      const r = progress.cases[c.id] || {},
        wait = r.at && r.ok === 'no' && Date.now() - r.at < CASE_WAIT;
      if (r.ok === 'yes')
        return `<div class="case-k done"><b>✓ ${esc(c.ask)}</b><p>${esc(c.opts[c.right])}</p><p class="muted small">Arendt: “${esc(c.yes)}”</p></div>`;
      return `<form class="case-k" data-case="${c.id}"><b>${esc(c.ask)}</b>${c.opts.map((o, i) => `<label class="case-opt"><input type="radio" name="a" value="${i}"${r.ans === i ? ' checked' : ''}> ${esc(o)}</label>`).join('')}
 <div class="label">CITE (UP TO 4)</div>${cards.length ? `<div class="case-cite">${cards.map(it => `<label><input type="checkbox" name="c" value="${esc(it.id)}"> ${esc(nm(it))}</label>`).join('')}</div>` : '<p class="muted small">Your board is empty. Pin the records that prove it first.</p>'}
 ${r.ok ? `<p class="case-r ${r.ok}">${r.ok === 'weak' ? 'Arendt: “Maybe. But nothing you cited shows it. Cite the records that do.”' : 'Arendt: “No. Read the records again before you bring me this.”'}</p>` : ''}
 <button class="action"${wait ? ' disabled' : ''}>${wait ? 'Arendt is reading your last attempt…' : 'Present to Arendt'}</button></form>`;
    })
    .join('')}</div>`;
}
function presentCase(f) {
  const c = boardCases.find(x => x.id === f.dataset.case),
    fd = new FormData(f),
    ans = fd.get('a'),
    cited = fd.getAll('c');
  if (ans === null) return toast('CHOOSE AN ANSWER FIRST');
  if (!cited.length) return toast('CITE AT LEAST ONE CARD');
  if (cited.length > 4) return toast('CITE FOUR CARDS AT MOST');
  const hits = cited.map(caseKey).filter(k => c.keys.includes(k)).length,
    ok = +ans !== c.right ? 'no' : hits >= c.need ? 'yes' : 'weak',
    r = (progress.cases[c.id] = { ok, ans: +ans, at: Date.now(), tries: (progress.cases[c.id]?.tries || 0) + 1 });
  logAccess('CASE', c.ask, { src: 'INDEPENDENT REVIEW', ...(ok === 'no' ? { flag: 'Conclusion rejected' } : {}) });
  pushAlert(
    'INDEPENDENT REVIEW',
    ok === 'yes'
      ? 'Case accepted: ' + c.opts[c.right]
      : ok === 'weak'
        ? 'Right answer, weak evidence. Cite better cards.'
        : 'Case rejected.'
  );
  if (ok === 'yes') {
    storyEvent('case:' + c.id);
    checkRank();
  }
  if (ok === 'no' && r.tries >= 3) storyEvent('case:guessing');
  save();
  refreshApp('board');
  if (ok === 'no') setTimeout(() => wallTab === 'case' && refreshApp('board'), CASE_WAIT + 200);
}
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-case]');
  if (!f) return;
  e.preventDefault();
  presentCase(f);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-evpin]');
  if (!b) return;
  const d = b.dataset;
  pinEvidence(d.evpin, d.l, d.s, d.d, d.r || '');
  b.textContent = 'Pinned ✓';
  b.disabled = true;
});
// a button that pins an evidence card: k is a key of EV_KINDS
const evPinBtn = (k, label, sub, date, ref) =>
  `<button class="ev-pin" data-evpin="${k}" data-l="${esc(label)}" data-s="${esc(sub)}" data-d="${esc(date)}"${ref ? ` data-r="${esc(ref)}"` : ''} title="Pin to the Evidence Board">📌 Pin</button>`;
function boardTap(id) {
  if (!boardSel || boardSel === id) {
    boardSel = boardSel === id ? null : id;
  } else {
    toggleLink(boardSel, id);
    boardSel = null;
  }
  wallMenu = null;
  refreshApp('board');
}
function tidy() {
  const n = progress.pins.length,
    cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(n * 2.2)))),
    rows = Math.ceil(n / cols);
  progress.pins.forEach((p, i) => {
    p.x = 9 + (i % cols) * (82 / Math.max(1, cols - 1));
    p.y = rows < 2 ? 45 : 16 + Math.floor(i / cols) * (70 / Math.max(1, rows - 1));
  });
  save();
  refreshApp('board');
}

// ---------- events ----------
document.addEventListener('click', e => {
  const s = e.target.closest('[data-wstr]');
  if (s) {
    e.stopPropagation();
    wallMenu = wallMenu === s.dataset.wstr ? null : s.dataset.wstr;
    refreshApp('board');
    return;
  }
  const t = e.target.closest('[data-wtag]');
  if (t) {
    e.stopPropagation();
    const [a, b] = wallMenu.split('|');
    if (t.dataset.wtag === 'cut') toggleLink(a, b);
    else {
      if (t.dataset.wtag) progress.tags[wallMenu] = t.dataset.wtag;
      else delete progress.tags[wallMenu];
      save();
    }
    wallMenu = null;
    refreshApp('board');
    return;
  }
  const w = e.target.closest('[data-wall]');
  if (w && w.tagName === 'BUTTON') {
    e.stopPropagation();
    if (w.dataset.wall === 'note') {
      let n = 1;
      while (progress.wnotes['note:' + n] !== undefined || progress.pins.some(p => p.id === 'note:' + n)) n++;
      progress.wnotes['note:' + n] = '';
      if (pinItem('note:' + n, true)) {
        const ta = windows.get('board')?.querySelector(`[data-wnote="note:${n}"]`);
        ta?.focus();
      }
    } else if (w.dataset.wall === 'tidy') tidy();
    return;
  }
  const k = e.target.closest('[data-wtabk]');
  if (k) {
    e.stopPropagation();
    wallTab = k.dataset.wtabk;
    refreshApp('board');
    return;
  }
  const pk = e.target.closest('[data-wpick]');
  if (pk) {
    e.stopPropagation();
    boardSel = pk.dataset.wpick || null;
    wallMenu = null;
    refreshApp('board');
    return;
  }
  const ti = e.target.closest('[data-wtie]');
  if (ti) {
    e.stopPropagation();
    const a = boardSel;
    toggleLink(a, ti.dataset.wtie);
    boardSel = a;
    refreshApp('board');
    return;
  }
  const c = e.target.closest('.bcard');
  if (c && !e.target.closest('button,textarea') && !c.dataset.dragged) {
    boardTap(c.dataset.pin);
    return;
  }
  if (e.target.closest('.board') && !e.target.closest('.bcard,.tag-menu,.str-tag') && (boardSel || wallMenu)) {
    boardSel = null;
    wallMenu = null;
    refreshApp('board');
  }
});
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-wpin]');
    if (!b) return;
    e.stopPropagation();
    if (pinItem(b.dataset.wpin)) {
      toast('PINNED TO EVIDENCE BOARD');
      b.textContent = 'On the board ✓';
    }
  },
  true
);
document.addEventListener('dblclick', e => {
  const c = e.target.closest('.bcard');
  if (!c || e.target.closest('textarea')) return;
  const o = c.querySelector('.bcard-btns button:not([data-xa])');
  if (o) o.click();
});
document.addEventListener('change', e => {
  const a = e.target.closest('[data-wadd]');
  if (a && a.value) {
    if (pinItem(a.value)) toast('PINNED TO EVIDENCE BOARD');
    return;
  }
  const h = e.target.closest('input[data-wall="hints"]');
  if (h) {
    wallHints = h.checked;
    refreshApp('board');
  }
});
document.addEventListener('input', e => {
  const n = e.target.closest('[data-wnote]');
  if (!n) return;
  progress.wnotes[n.dataset.wnote] = n.value.slice(0, 400);
  clearTimeout(n._t);
  n._t = setTimeout(save, 400);
});
document.addEventListener(
  'submit',
  e => {
    const f = e.target.closest('.board-add');
    if (!f) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const i = f.querySelector('input');
    if (i.value.trim()) {
      pinRecord(i.value);
      i.value = '';
    }
  },
  true
);
// drag cards (desktop); the strings follow
document.addEventListener('pointerdown', e => {
  const c = e.target.closest('.bcard');
  if (!c || isPhone() || e.target.closest('button,textarea')) return;
  const b = c.parentElement.getBoundingClientRect();
  wallH = b.height;
  boardDrag = { c, b, x: e.clientX, y: e.clientY, moved: false };
  delete c.dataset.dragged;
});
document.addEventListener('pointermove', e => {
  const d = boardDrag;
  if (!d) return;
  if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
  d.moved = true;
  d.c.classList.add('lift');
  const x = Math.max(7, Math.min(93, ((e.clientX - d.b.left) / d.b.width) * 100)),
    y = Math.max(9, Math.min(91, ((e.clientY - d.b.top) / d.b.height) * 100));
  d.c.style.left = x + '%';
  d.c.style.top = y + '%';
  const p = progress.pins.find(p => p.id === d.c.dataset.pin);
  if (p) {
    p.x = x;
    p.y = y;
  }
  const board = d.c.parentElement,
    S = stringsHtml(Object.fromEntries(progress.pins.map(p => [p.id, [p.x, p.y]])));
  board.querySelector('svg').outerHTML = S.svg;
  board.querySelectorAll('.str-tag').forEach(t => t.remove());
  board.insertAdjacentHTML('beforeend', S.tags);
});
document.addEventListener('pointerup', () => {
  const d = boardDrag;
  boardDrag = null;
  if (d && d.moved) {
    d.c.classList.remove('lift');
    d.c.dataset.dragged = '1';
    save();
    setTimeout(() => delete d.c.dataset.dragged, 50);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (boardSel || wallMenu) && windows.get('board')) {
    boardSel = null;
    wallMenu = null;
    refreshApp('board');
  }
});
