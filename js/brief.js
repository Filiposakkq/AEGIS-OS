// Daily Brief and cable traffic. Data: js/data/brief.js.
// Cables arrive over time (one every few minutes, sooner after a story step) and are kept in progress.cables.
// Loaded before js/app.js; uses its helpers only when called.

Object.assign(progress, { cables: [] }, { ...progress }); // [{id, at, read}]
const cableById = id => cables.find(c => c.id === id);
const cableOk = c => (c.stage || 0) <= stage();
let briefTab = 'brief',
  cableSel = '',
  nextCable = 0;
const unreadCables = () => progress.cables.filter(c => !c.read).length;
function receiveCable(c, at = Date.now(), quiet) {
  if (progress.cables.some(x => x.id === c.id)) return;
  progress.cables.unshift({ id: c.id, at, read: false });
  save();
  if (!quiet) {
    const t = `${c.prec} / ${c.from}`;
    if (typeof simLoud === 'function' && simLoud() && !locked()) pushAlert('CABLE / ' + t, c.subj);
    else if (typeof logNote === 'function') logNote('CABLE / ' + t, c.subj);
    if (typeof ticker === 'function') ticker('CABLE', `${c.from}: ${c.subj}`);
    if (c.prec === 'FLASH' && c.from === '47-8') glitch(700);
  }
  cableBadge();
  refreshApp('brief');
}
function cableBadge() {
  const sc = document.querySelector('[data-shortcut="brief"]');
  if (sc) sc.dataset.n = unreadCables() || '';
}
function cableTick() {
  if (document.hidden || (typeof settings !== 'undefined' && settings.live === 'off')) return;
  const now = Date.now();
  const due = cables.filter(c => cableOk(c) && !progress.cables.some(x => x.id === c.id));
  if (!due.length) return;
  // a story cable for the current stage jumps the queue
  const story = due.find(c => c.stage && c.stage <= stage());
  if (story && now >= Math.min(nextCable, (story._seen = story._seen || now) + 40000)) {
    receiveCable(story);
    nextCable = now + 180000 + Math.random() * 180000;
    return;
  }
  if (now >= nextCable) {
    receiveCable(due.find(c => !c.stage) || due[0]);
    nextCable = now + 180000 + Math.random() * 180000;
  }
}
function briefStart() {
  if (!progress.cables.length)
    cables
      .filter(c => !c.stage)
      .slice(0, 4)
      .forEach((c, i) => receiveCable(c, Date.now() - (4 - i) * 23 * 60000, true));
  nextCable = Date.now() + 120000 + Math.random() * 60000;
  cableBadge();
  setInterval(cableTick, 5000);
}
window.addEventListener('load', briefStart);

const precCss = p => ({ ROUTINE: '', PRIORITY: 'amber', IMMEDIATE: 'red', FLASH: 'red flash' })[p] || '';
const recButtons = ids =>
  ids
    .filter(id => findFile(id))
    .map(id => `<button class="rec-link" data-file="${id}">${id}</button>`)
    .join(' ');
function briefApp() {
  const items = briefItems.filter(b => (b.stage || 0) <= stage());
  const got = progress.cables.map(x => ({ ...x, c: cableById(x.id) })).filter(x => x.c);
  const tabs = `<div class="toolbar apptabs"><button data-btab="brief" class="${briefTab === 'brief' ? 'on' : ''}">Daily Brief</button><button data-btab="cables" class="${briefTab === 'cables' ? 'on' : ''}">Cables${unreadCables() ? ` (${unreadCables()})` : ''}</button><button data-btab="triage" class="${briefTab === 'triage' ? 'on' : ''}">Triage</button><span class="muted">${briefTab === 'brief' ? 'Prepared 06:00Z for the Director' : briefTab === 'triage' ? 'Route routine traffic to its desk' : got.length + ' received today'}</span></div>`;
  if (briefTab === 'triage')
    return `<div class="pad">${header('COMMUNICATIONS CENTER / ROUTING', 'Cable Triage')}${tabs}${triageHtml()}</div>`;
  if (briefTab === 'brief')
    return `<div class="pad">${header('ANALYSIS DIRECTORATE / FOR THE DIRECTOR', 'AEGIS Daily Brief')}${tabs}
  <p class="muted small">The Director's 06:00 summary of the K-17 world. The letters in brackets are each item's classification: S secret, TS top secret, SI signals intelligence, NF no foreign nationals. Sources open the record behind an item.</p>
  <div class="brief"><div class="cls-banner cls-ts">TOP SECRET//SI//TK//NOFORN</div><div class="brief-head"><b>AEGIS DAILY BRIEF</b><span>TUESDAY 28 JANUARY 2031 · ${items.length} ITEMS</span></div>
  ${items.map((b, i) => `<article class="brief-item${b.stage ? ' update' : ''}"><div class="brief-n">${i + 1}</div><div><h4><span class="portion">(${esc(b.cls)})</span> ${esc(b.head)}</h4><p>${esc(b.text)}</p>${b.recs.length ? `<p class="brief-recs">Sources: ${recButtons(b.recs)}</p>` : ''}</div></article>`).join('')}
  <div class="cls-banner cls-ts">TOP SECRET//SI//TK//NOFORN</div></div></div>`;
  const sel = cableById(cableSel) && progress.cables.find(x => x.id === cableSel);
  return `<div class="pad">${header('COMMUNICATIONS CENTER / CABLE TRAFFIC', 'Cables')}${tabs}<p class="muted small">Cables are short official messages from the stations on the network, in telegram style. The first word says how urgent it is: ROUTINE, PRIORITY, IMMEDIATE, FLASH (most urgent). FM is the sender, SUBJ the subject, BT marks where the text starts and ends. New ones arrive every few minutes; Related opens the records a cable mentions.</p><div class="cable-split"><div class="cable-list">${got.map(x => `<button data-cable="${x.id}" class="${x.id === cableSel ? 'on' : ''}${x.read ? '' : ' unread'}"><span class="prec ${precCss(x.c.prec)}">${x.c.prec}</span><b>${esc(x.c.subj)}</b><small>${esc(x.c.from)} · ${zAt(x.at).slice(0, 5)} Z</small></button>`).join('') || '<p class="muted">No cables yet.</p>'}</div>
 <div class="cable-view">${sel ? cableHtml(cableById(cableSel), sel) : '<p class="muted">Select a cable to read it.</p>'}</div></div></div>`;
}
function cableHtml(c, x) {
  return `<pre class="cable">${esc(`${c.prec}
${c.id} 28${zAt(x.at)
    .replace(/:\d\d Z/, 'Z')
    .replace(':', '')} JAN 31
FM ${c.from}
TO ${c.to}
BT
${c.prec === 'FLASH' ? 'TOP SECRET' : 'SECRET'} //NOFORN
SUBJ: ${c.subj}
1. ${c.text}
BT`)}</pre>${c.recs.length ? `<p class="brief-recs">Related: ${recButtons(c.recs)}</p>` : ''}`;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.btab) {
      briefTab = b.dataset.btab;
      refreshApp('brief');
      return;
    }
    if (b.dataset.cable) {
      cableSel = b.dataset.cable;
      const x = progress.cables.find(y => y.id === cableSel);
      if (x && !x.read) {
        x.read = true;
        save();
        cableBadge();
      }
      refreshApp('brief');
      const v = document.querySelector('.window[data-id="brief"] .cable-view');
      if (v && isPhone()) v.scrollIntoView({ block: 'start' });
    }
  },
  true
);
