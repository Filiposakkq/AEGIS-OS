// Paper: records that look their age, the UV lamp, printer tracking dots and the page room 4-11 printed.
// Data: js/data/paper.js. Loaded after js/desk.js; the record and printout markup is in js/app.js and js/ops.js.

Object.assign(progress, { ghostPrint: false, ghostSolved: false }, { ...progress });

// ---------- Era: typewritten (before 2000), photocopied fax (before 2020), digital ----------
const eraOf = f => ((f.date || '2031') < '2000' ? 'era-type' : (f.date || '2031') < '2020' ? 'era-scan' : '');
// a typist's slip, struck over with x's and typed again
const typo = s => s.replace(/\b([a-z]{8,})\b/, w => w.slice(0, 3) + w[4] + w[3] + 'xxxx ' + w);

// ---------- UV lamp ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-uv]');
  if (!b) return;
  const d = b.closest('.window')?.querySelector('.doc');
  if (!d) return;
  const on = d.classList.toggle('uv');
  b.classList.toggle('on', on);
  if (on && uvMarks[b.dataset.uv]) logAccess('UV', b.dataset.uv);
});
document.addEventListener('pointermove', e => {
  const d = e.target.closest?.('.doc.uv');
  if (!d) return;
  const at = (el, r = el.getBoundingClientRect()) => {
    el.style.setProperty('--x', (e.clientX - r.left) / (el.currentCSSZoom || 1) + 'px');
    el.style.setProperty('--y', (e.clientY - r.top) / (el.currentCSSZoom || 1) + 'px');
  };
  at(d);
  d.querySelectorAll('.blackout i').forEach(i => at(i));
});

// ---------- Printer tracking dots ----------
function dotCols(p) {
  const d = new Date(p.t || Date.now());
  const [hh, mm] = p.t ? [d.getUTCHours(), d.getUTCMinutes()] : (p.at.match(/\d+/g) || [0, 0]).map(Number);
  return [mm, hh, ...DOT_DATE, ...(p.ghost ? printerSerials.ghost : printerSerials[printRules.printer])];
}
function dotsSvg(p) {
  const cols = dotCols(p);
  const dots = cols.flatMap((v, c) =>
    [64, 32, 16, 8, 4, 2, 1].map((w, r) => (v & w ? `<circle cx="${c * 10 + 5}" cy="${r * 10 + 5}" r="2"/>` : ''))
  );
  return `<svg class="mic" viewBox="0 0 70 70" aria-label="Tracking dots">${dots.join('')}</svg>`;
}
const blueOn = new Set();
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-blue]');
    if (!b) return;
    e.stopPropagation();
    blueOn.has(b.dataset.blue) ? blueOn.delete(b.dataset.blue) : blueOn.add(b.dataset.blue);
    refreshApp('printer');
  },
  true
);
// From stage 2 your first print brings a second page: same record, printed 660 s from now, by a printer that is not on the books.
function ghostPrint(p) {
  if (stage() < 2 || progress.ghostPrint) return;
  progress.ghostPrint = true;
  const t = Date.now() + 660000;
  progress.prints.unshift({
    ...p,
    n: 'PRN-????',
    t,
    at: new Date(t).toISOString().slice(11, 16) + 'Z',
    st: 'tray',
    ghost: true
  });
  save();
}
document.addEventListener('submit', e => {
  const f = e.target.closest('.ghost-form');
  if (!f) return;
  e.preventDefault();
  const v = f.querySelector('input').value.replace(/\D/g, '').replace(/^0/, '');
  if (v !== '411') {
    f.querySelector('small').textContent = 'No printer with that serial. Read the last two columns again.';
    return;
  }
  progress.ghostSolved = true;
  save();
  logAccess('FINDING', 'PRN-???? printed by serial 04-11', { flag: 'Printer not on the K-17 inventory' });
  storyEvent('dots');
  refreshApp('printer');
});
