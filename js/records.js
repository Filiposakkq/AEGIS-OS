// Records: classification markings, clearances and read-ins, the "About this record" context panel,
// record-ID links inside text, and detail crops for photos shared by many records.
// Data: js/data/glossary.js. Loaded before js/app.js; openFile() in app.js builds the page from these.

// ---------- Classification markings ----------
// Record "class" → level. Compartments come from what the record is about.
const LEVELS = {
  UNCLASSIFIED: { lv: 'U', word: 'UNCLASSIFIED', css: 'u' },
  RESTRICTED: { lv: 'C', word: 'CONFIDENTIAL', css: 'c' },
  SECRET: { lv: 'S', word: 'SECRET', css: 's' },
  'TS // SCI': { lv: 'TS', word: 'TOP SECRET', css: 'ts' },
  'TS // SAP': { lv: 'TS', word: 'TOP SECRET', css: 'sap' },
  'EYES ONLY': { lv: 'TS', word: 'TOP SECRET', css: 'eo' }
};
const COMPARTMENTS = [
  ['IRON VEIL', /IRON VEIL|Hangar 2|NIGHTJAR/i],
  ['JANUS', /JANUS|sl4|Sublevel 4|room 4-11|op-47-8|HOUSEKEEPER|LC-11/i],
  ['GATEWAY', /GATEWAY|13B|Track 13|UA-013/i],
  ['NIGHTGLASS', /NIGHTGLASS|LANTERN|channel 03|Contact 118/i],
  ['LANTERN', /LANTERN|North Annex|Hale|1984/i, 2], // dormant compartment, reactivated at stage 2
  ['CROWN', /CROWN|Phase III/i],
  ['BLUEBOOK', /BLUEBOOK|UAPTF/i]
];
function compartmentsOf(f) {
  if (f.id.startsWith('0x')) return ['JANUS'];
  const t = [f.id, f.title, f.subject, f.body].join(' ');
  return COMPARTMENTS.filter(([, re, st]) => (!st || stage() >= st) && re.test(t))
    .map(([c]) => c)
    .slice(0, 2);
}
// Controlled Unclassified Information: medical records marked RESTRICTED are privacy-controlled.
const CUI_CAT = { MR: 'PRVCY', PR: 'PRVCY' };
function marking(f) {
  const L = LEVELS[f.class] || LEVELS.SECRET,
    pre = (f.id.match(/^[A-Z]+|^0x/) || [''])[0];
  if (f.class === 'RESTRICTED' && CUI_CAT[pre])
    return {
      lv: 'CUI',
      css: 'cui',
      comps: [],
      banner: 'CUI//SP-' + CUI_CAT[pre],
      portion: '(CUI)',
      tokens: ['CUI', 'SP-' + CUI_CAT[pre]]
    };
  const comps = L.lv === 'TS' || L.lv === 'S' ? compartmentsOf(f) : [];
  const ctl =
    L.lv === 'TS'
      ? [pre === 'SG' ? 'SI' : pre === 'SAT' || pre === 'IMG' || pre === 'IM' ? 'TK' : ''].filter(Boolean)
      : [];
  const sap = L.css === 'sap' || L.css === 'eo' ? comps.map(c => 'SAR-' + c.replace(' ', '')) : [];
  const parts = [L.word, ...ctl, ...(sap.length ? sap : comps)];
  const handling = L.lv === 'U' ? [] : L.css === 'eo' ? ['EYES ONLY', 'ORCON'] : ['NOFORN'];
  // extra dissemination controls: imagery, procurement, audit trails
  if (L.lv === 'TS' && ctl.includes('TK')) handling.push('IMCON');
  if (pre === 'PC' && L.lv !== 'U') handling.push('PROPIN');
  if (pre === 'AU' && L.lv === 'TS' && !handling.includes('ORCON')) handling.push('ORCON');
  const portion = [L.lv, ...ctl, ...(sap.length ? ['SAR'] : [])].join('//');
  return {
    lv: L.lv,
    css: L.css,
    comps,
    banner: [...parts, handling.join('/')].filter(Boolean).join('//'),
    portion: `(${portion}${L.lv === 'U' ? '' : '//NF'})`,
    tokens: [L.word, ...ctl, ...(sap.length ? ['SAR'] : []), ...handling]
  };
}

// ---------- Clearance and read-ins ----------
Object.assign(progress, { readins: [], requests: [] }, { ...progress });
// SI and TK come with your billet. Every other compartment needs a read-in briefing at the Security Office
// (js/security.js); progress.briefed lists the ones you have completed. IRON VEIL can also be inferred.
const BASE_READINS = ['SI', 'TK'];
const ALL_COMPS = [
  'SI',
  'TK',
  'NIGHTGLASS',
  'BLUEBOOK',
  'GATEWAY',
  'JANUS',
  'CROWN',
  'LANTERN',
  'KESTREL',
  'IRON VEIL'
];
// saves from before briefings existed keep what they had
if (!Array.isArray(progress.briefed))
  progress.briefed =
    (progress.seen || []).length || progress.open.length
      ? ['NIGHTGLASS', 'BLUEBOOK', ...(progress.readins || []).filter(c => c !== 'IRON VEIL')]
      : [];
const inferredIV = () => (progress.theories || []).some(t => t === 't-gateway' || t === 't-13b');
function readInRules() {
  return ALL_COMPS.filter(
    c => BASE_READINS.includes(c) || progress.briefed.includes(c) || (c === 'IRON VEIL' && inferredIV())
  );
}
const isReadIn = c => readInRules().includes(c);
// progress.readins: compartments you have already been told about (available for briefing, or inferred)
function checkReadIns(quiet) {
  if (inferredIV() && !progress.readins.includes('IRON VEIL')) {
    progress.readins.push('IRON VEIL');
    save();
    if (!quiet) {
      toast('READ-IN: IRON VEIL');
      if (typeof logNote === 'function')
        logNote('CLEARANCE / READ-IN', 'IRON VEIL. No one read you in. You worked it out.');
    }
  }
  if (typeof eligibility !== 'function') return;
  for (const c of ALL_COMPS) {
    if (BASE_READINS.includes(c) || isReadIn(c) || progress.readins.includes(c) || eligibility(c)[0] !== 'brief')
      continue;
    progress.readins.push(c);
    save();
    if (!quiet) {
      toast('READ-IN AVAILABLE: ' + c);
      if (typeof logNote === 'function')
        logNote(
          'SECURITY OFFICE / READ-IN AVAILABLE: ' + c,
          `You are eligible for ${c}. Open the Security Office for your briefing.`
        );
    }
  }
}
function recordsEvent() {
  setTimeout(() => checkReadIns(false), 50);
}
function clearanceHtml() {
  const all = ALL_COMPS.filter(c => !compDefs[c].stage || stage() >= compDefs[c].stage);
  return `<h3>Clearance</h3>${spec([
    ['Operator', 'A-7742-06 / Level 5'],
    ['Clearance', 'TOP SECRET // SCI'],
    ['Caveat', 'NOFORN']
  ])}
 <div class="readins">${all
   .map(c => {
     const on = isReadIn(c);
     return `<span class="readin${on ? ' on' : ''}">${on ? '✓' : '✕'} ${c}${c === 'IRON VEIL' && on ? ' <small>(inferred)</small>' : ''}</span>`;
   })
   .join('')}</div>
 <p class="muted small">Sealed annexes in a compartment you are not read into stay withheld. Read-ins are given at the Security Office after a short briefing. <button class="rec-link" data-open="security">Security Office</button> <button class="rec-link" data-guide="access">What do these mean?</button></p>`;
}

// ---------- Context panel ----------
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const glossRe = glossary.map(g => [
  g,
  new RegExp(
    `(?<![\\w-])${reEsc(g[0])}(?![\\w-])`,
    g[0] === 'Z' || g[0] === 'IR' || g[0] === 'EO' || g[0] === 'AOS' ? '' : 'i'
  )
]);
const ID_RE = /(?<![\w-])((?:[A-Z]{2,3}-\d{3})|0x0[0-3])(?![\w-])/g;
function docType(f) {
  const p = f.id.startsWith('0x') ? '0x' : (f.id.match(/^[A-Z]+/) || [''])[0];
  return docTypes[p] || ['Record', 'AEGIS Directorate', 'An archive record.'];
}
function contextHtml(f, m) {
  const [type, office, what] = docType(f);
  const text = [f.title, f.subject, f.body, f.evidence, f.assessment, f.lore || ''].join(' ');
  const found = glossRe.filter(([g, re]) => re.test(text)).map(([g]) => g);
  const groups = {};
  for (const g of found) (groups[g[1]] = groups[g[1]] || []).push(g);
  const order = [
    'PROGRAMME',
    'COMPARTMENT',
    'EVIDENCE',
    'SYSTEM',
    'ACCOUNT',
    'DOCUMENT',
    'NAME',
    'EQUIPMENT',
    'PLACE',
    'PERSON',
    'TERM'
  ];
  const refs = [...new Set([...text.matchAll(ID_RE)].map(x => x[1]))].filter(id => id !== f.id && findFile(id));
  const access = m.comps.filter(c => !isReadIn(c));
  return `<div class="ctx-h">ABOUT THIS RECORD</div>
 <div class="ctx-type"><b>${esc(type)}</b><span>${esc(office)}</span><p>${esc(what)}</p></div>
 ${refs.length ? `<div class="ctx-sec"><small>RECORDS MENTIONED</small><p>${refs.map(id => `<button class="rec-link" data-file="${id}">${id}</button> ${esc(findFile(id).title)}`).join('<br>')}</p></div>` : ''}
 <div class="ctx-sec"><small>MARKING</small>${m.tokens.map(t => (markingNotes[t] ? `<p><b>${esc(t)}</b> ${esc(markingNotes[t].split(': ').slice(1).join(': ') || markingNotes[t])}</p>` : '')).join('')}${m.comps.length ? `<p><b>${m.comps.map(esc).join(', ')}</b> compartment${m.comps.length > 1 ? 's' : ''}: only people read in may see the restricted parts.</p>` : ''}</div>
 <div class="ctx-sec"><small>YOUR ACCESS</small><p class="${access.length ? 'amber' : 'green'}">${access.length ? `Not read into ${access.map(esc).join(', ')}. Sealed annex withheld.` : 'Full access at your clearance.'}</p></div>
 ${order
   .filter(k => groups[k])
   .map(
     k =>
       `<div class="ctx-sec"><small>${k === 'PERSON' ? 'PEOPLE' : k === 'TERM' ? 'TERMS' : k + (k.endsWith('S') ? '' : 'S')}</small>${groups[
         k
       ]
         .map(g => {
           const p = k === 'PERSON' && typeof personByName === 'function' && personByName(g[0]);
           return `<p>${p ? `<button class="rec-link" data-person="${p.id}">${esc(g[2])}</button>` : `<b>${esc(g[2])}</b>`} ${esc(g[3])}</p>`;
         })
         .join('')}</div>`
   )
   .join('')}
 <div class="ctx-sec ctx-help"><small>HANDBOOK</small><p><button class="rec-link" data-guide="marks">Markings</button> · <button class="rec-link" data-guide="access">Clearances</button> · <button class="rec-link" data-guide="ids">Record IDs</button> · <button class="rec-link" data-guide="abbr">Abbreviations</button></p></div>`;
}
// The clues that run through the case: marked in the text, listed under KEY FACTS, tap one to search for it.
// [pattern, what to search for, why it matters]
const CLUES = [
  [/\b660[ -]?(?:s|seconds?|-second)\b|\beleven minutes\b|\b11 minutes\b/i, '660', 'The eleven-minute offset'],
  [/\bop-47-8\b/i, 'op-47-8', 'The account nobody owns'],
  [/\bchannel 03\b|\bNG-CH03\b/i, 'channel 03', 'The 1984 hydrophone channel'],
  [/\b(?:room|door) 4-11\b/i, '4-11', 'The room left off the drawings'],
  [/\bHOUSEKEEPER(?:-11)?\b/, 'HOUSEKEEPER', 'The scheduler job on an 11-minute beat'],
  [/\bContact 118\b/i, 'Contact 118', 'The seabed contact']
];
const CLUE_RE = new RegExp(CLUES.map(c => `(?:${c[0].source})`).join('|'), 'gi');
const clueOf = m => CLUES.find(c => c[0].test(m));
// marks clues in text that is already HTML, leaving the tags alone
const clueMark = h =>
  h
    .split(/(<[^>]+>)/)
    .map(s =>
      s[0] === '<'
        ? s
        : s.replace(CLUE_RE, m => {
            const c = clueOf(m);
            return c
              ? `<mark class="clue" data-clue="${esc(c[1])}" title="${esc(c[2])}: tap to find it in other records">${m}</mark>`
              : m;
          })
    )
    .join('');
// Escape text and turn record IDs into links (and mark the clues).
const linkIds = s =>
  clueMark(
    esc(s).replace(ID_RE, (x, id) => (findFile(id) ? `<button class="rec-link" data-file="${id}">${id}</button>` : x))
  );
// KEY FACTS at the top of a record: the gist, what it points to, the clues in it
function keyFacts(f, body) {
  const why = recordWhy[f.id],
    text = [f.title, f.subject, why, body, f.evidence, f.assessment].join(' '),
    gist = why || (String(body).match(/^.*?[.!?](?=\s|$)/) || [body])[0],
    refs = [...new Set([...text.matchAll(ID_RE)].map(x => x[1]))].filter(id => id !== f.id && findFile(id)),
    clues = CLUES.filter(c => c[0].test(text));
  return `<div class="doc-why doc-key"><b>KEY FACTS</b><ul><li><i>${why ? 'In plain words' : 'In short'}:</i> ${linkIds(gist)}</li>${
    refs.length
      ? `<li><i>Points to:</i> ${refs
          .slice(0, 5)
          .map(id => `<button class="rec-link" data-file="${id}">${id}</button>`)
          .join(' ')}${refs.length > 5 ? ` and ${refs.length - 5} more` : ''}</li>`
      : ''
  }${clues.length ? `<li><i>Clues:</i> ${clues.map(c => `<button class="clue-chip" data-clue="${esc(c[1])}" title="Find it in other records">${esc(c[2])}</button>`).join(' ')}</li>` : ''}</ul></div>`;
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-clue]');
  if (c) setTimeout(() => runSearch(c.dataset.clue)); // after the record window has taken its own click
});

// ---------- Photos shared by many records ----------
// The first record (or the one named here) shows a photo whole; the others show a detail crop
// of it, labelled with the source record, so reused evidence reads as reused on purpose.
const PHOTO_HOME = {
  'nightglass-rov-2': 'FO-032',
  'track07-ir': 'UA-007',
  'ironveil-thermal': 'IMG-004',
  'vanta3-sat-2': 'SAT-019'
};
let photoUse = null;
function photoHome(k) {
  if (!photoUse) {
    photoUse = {};
    const keep = new Set((typeof comparePairs !== 'undefined' ? comparePairs : []).map(c => c.file));
    for (const r of data)
      for (const p of r.photos || []) {
        (photoUse[p] ||= {
          n: 0,
          home: PHOTO_HOME[(pic(p) || '').replace(/^img\/|\.\w+$/g, '')] || PHOTO_HOME[p] || r.id,
          keep: new Set()
        }).n++; // records use short keys (ocean2) or file names
        if (keep.has(r.id)) photoUse[p].keep.add(r.id);
      }
  }
  return photoUse[k];
}
const hash = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
function photoHtml(f, k, i) {
  const src = pic(k);
  if (!src) return '';
  const u = photoHome(k);
  if (!u || u.n < 3 || u.home === f.id || u.keep.has(f.id) || f.id.startsWith('EQ'))
    return `<img loading="lazy" decoding="async" src="${src}" data-photo="${esc(k)}" alt="${esc(f.title)} evidence image ${i + 1}" title="Open image">`;
  const h = hash(f.id + k),
    x = 15 + (h % 70),
    y = 20 + ((h >>> 8) % 60),
    s = (1.7 + ((h >>> 16) % 9) / 10).toFixed(2);
  return `<figure class="chip" title="Open full image"><img loading="lazy" decoding="async" src="${src}" data-photo="${esc(k)}" alt="${esc(f.title)} detail ${i + 1}" style="transform-origin:${x}% ${y}%;transform:scale(${s})"><figcaption>DETAIL ${s}× · SOURCE ${esc(u.home)}</figcaption></figure>`;
}

// under a record's images: what each one shows, and where it was first filed when it is borrowed
function figCaps(f, gallery) {
  const caps = gallery
    .map((k, i) => {
      const src = pic(k);
      if (!src) return '';
      const m =
          photoMeta[
            src
              .split('/')
              .pop()
              .replace(/\.\w+$/, '')
          ] || photoMeta[k],
        u = photoHome(k),
        from = u && u.home !== f.id && findFile(u.home);
      return `<li><b>Fig. ${i + 1}</b> ${esc(m ? `${m[1]}.` : 'Reference image.')}${from ? ` <span class="muted">Filed with <button class="rec-link" data-file="${esc(u.home)}">${esc(u.home)}</button>; reused here for comparison.</span>` : ''}</li>`;
    })
    .join('');
  return caps ? `<ol class="fig-caps">${caps}</ol>` : '';
}
// why two records are cross-referenced, in a few words
const recTxt = r => [r.title, r.subject, r.body, r.evidence, r.assessment, r.lore || '', r.annex || ''].join(' ');
let rareTerms; // glossary terms in fewer than 25 records: shared common words (K-17, Z) say nothing
function linkWhy(a, b) {
  const ta = recTxt(a),
    tb = recTxt(b);
  if (ta.includes(b.id)) return 'Cited in this record';
  if (tb.includes(a.id)) return 'Cites this record';
  rareTerms ||= glossRe.filter(([, re]) => data.filter(r => re.test(recTxt(r))).length < 25);
  const both = rareTerms.filter(([, re]) => re.test(ta) && re.test(tb)).map(([g]) => g[0]);
  if (both.length) return 'Both: ' + both.slice(0, 3).join(', ');
  if ((a.photos || []).some(p => (b.photos || []).includes(p))) return 'Same image';
  if (a.date && a.date === b.date) return 'Same day';
  return a.folder === b.folder ? 'Same file series' : 'Linked by the archivist';
}
// Short coloured marking for lists (Archive Registry, File Explorer).
function clsTag(f) {
  const m = marking(f);
  return `<span class="cls-tag cls-${m.css}" title="${esc(m.banner)}">${esc(m.portion.slice(1, -1).replace('//NF', ''))}</span>`;
}
const statusTag = s =>
  `<b class="st st-${esc(
    String(s || 'OPEN')
      .toLowerCase()
      .split(/\W/)[0]
  )}">${esc(s || 'OPEN')}</b>`;
