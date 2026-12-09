// Induction day (app: Induction): a new operator's first shift, step by step, with D. Quill.
// Apps are issued as the steps need them; the rest stay dimmed until induction ends or is skipped.
// Spot checks and need-to-know questions wait until it is over. Data: js/data/induct.js.

Object.assign(progress, { induct: INDUCT_FRESH ? { on: true, i: 0 } : { on: false } }, { ...progress });
const IND = progress.induct;
const inductCur = () => (IND.on ? inductSteps[IND.i] : null);
// apps you hold now: the base set, and every step's apps up to the current one
const inductIssued = () => new Set([...INDUCT_BASE, ...inductSteps.slice(0, IND.i + 1).flatMap(s => s.issue)]);
const inductLocked = id => IND.on && !!apps[id] && !inductIssued().has(id.split(':')[0]);
const inductDone = {
  nda: () => !!IND.nda,
  // answered, or the voicemail played after a missed or declined ring
  call: () =>
    progress.callsDone.includes('c-induct') &&
    call?.c?.id !== 'c-induct' &&
    !progress.vm.some(v => v.id === 'c-induct' && !v.heard),
  handbook: () => !!IND.read,
  brief: () => progress.cables.some(c => c.read),
  triage: () => (progress.triage?.done || []).some(x => x.ok) || progress.triage?.best > 0,
  readin: () => progress.briefed.length > 0,
  paper: () =>
    progress.access.some(e => e.a === 'PRINT') && printsOut() === 0 && !(progress.safe && progress.safe.open),
  lock: () => !!IND.locked && !isLocked()
};
function inductStart(i) {
  const s = inductSteps[i];
  if (s.id === 'call') storyEvent('induct:call');
  inductStyle();
}
function inductTick() {
  if (!IND.on || isLocked()) {
    if (IND.on && inductCur()?.id === 'lock' && isLocked()) IND.locked = true;
    return;
  }
  const s = inductCur();
  if (!inductDone[s.id]()) return inductPill();
  logAccess('INDUCTION', 'Step ' + (IND.i + 1) + ' done: ' + s.t, { src: 'SECURITY OFFICE' });
  if (IND.i + 1 < inductSteps.length) {
    IND.i++;
    save();
    pushAlert('INDUCTION ' + (IND.i + 1) + '/' + inductSteps.length, inductCur().t);
    inductStart(IND.i);
  } else inductEnd(false);
  refreshApp('induct');
  inductPill();
}
function inductEnd(skipped) {
  IND.on = false;
  IND.skipped = skipped;
  IND.at = zNow();
  save();
  inductStyle();
  inductPill();
  refreshApp('induct');
  if (!skipped) {
    pushAlert(
      'INDUCTION COMPLETE',
      'You hold the core apps. More are issued as you rise: Mission Control has your tasking and your ladders.'
    );
    storyEvent('induct:done');
    setTimeout(() => isLocked() || openApp('mission'), 1200); // hand the new analyst their job
  }
  storyEvent('induct:end');
}
// dim the apps not issued yet, wherever they are listed
function inductStyle() {
  let st = document.getElementById('inductStyle');
  if (!st) {
    st = document.head.appendChild(document.createElement('style'));
    st.id = 'inductStyle';
  }
  const ids = IND.on ? Object.keys(apps).filter(inductLocked) : [];
  st.textContent = ids.length
    ? `${ids.map(id => `[data-open="${id}"],[data-shortcut="${id}"]`).join(',')}{opacity:.32;filter:grayscale(1)}`
    : '';
}
// the floating reminder of the current step
function inductPill() {
  let p = document.getElementById('inductPill');
  const s = inductCur();
  // on the phone it would cover the Induction page itself
  const on = !!s && !isLocked() && !(isPhone() && active === 'induct');
  document.body.classList.toggle('has-pill', on); // the phone windows make room for it (css: has-pill)
  if (!on) return p?.remove();
  if (!p) {
    document.body.insertAdjacentHTML('beforeend', '<button id="inductPill" class="induct-pill"></button>');
    p = document.getElementById('inductPill');
  }
  const h = `<small>INDUCTION · STEP ${IND.i + 1} OF ${inductSteps.length}</small><b>${esc(s.t)}</b><i>›</i>`;
  if (p.dataset.h !== h) p.innerHTML = p.dataset.h = h;
}
function inductGo(a) {
  if (a.startsWith('guide:')) return openGuide(a.slice(6));
  if (a.startsWith('file:')) return openFile(a.slice(5));
  if (a.startsWith('brief:')) {
    briefTab = a.slice(6);
    if (windows.get('brief')) refreshApp('brief');
  }
  if (a === 'phone' && progress.vm.some(v => !v.heard)) ((phoneTab = 'vm'), refreshApp('phone')); // missed the call
  openApp(a.split(':')[0]);
}
const ndaHtml = () =>
  `<div class="nda"><div class="nda-head"><b>AEGIS FORM K-4</b><span>CLASSIFIED INFORMATION NONDISCLOSURE AGREEMENT</span></div><ol>${ndaClauses.map(c => `<li>${esc(c)}</li>`).join('')}</ol>${
    IND.nda
      ? `<p class="nda-signed">Signed <b>${esc(IND.nda)}</b> · witnessed D. QUILL, SSO · ${esc(IND.ndaAt || '')}</p>`
      : `<form class="nda-sign" data-nda><label>Signature (your surname)<input name="n" autocomplete="off" spellcheck="false" placeholder="${esc(opName().toUpperCase())}"></label><button class="action">Sign</button></form>`
  }</div>`;
function inductApp() {
  const n = inductSteps.length;
  if (!IND.on)
    return `<div class="induct pad"><div class="ind-done"><b>${IND.skipped ? 'INDUCTION SKIPPED' : 'INDUCTION COMPLETE'}</b><p>${IND.skipped ? 'You skipped induction. You hold the core apps; more are issued as your case rank, duty grade and read-ins grow. Each app has a ? in its title bar that opens its page in the Handbook.' : 'You hold the core apps; more are issued as your case rank, duty grade and read-ins grow. Each app has a ? in its title bar that opens its page in the Handbook.'}</p><p>Every step is still here if you want to read it again.</p><p><b>Next:</b> Mission Control explains the job and lists what to do next.</p><div class="ind-btns"><button class="action" data-ind-go="mission">Open Mission Control</button><button data-ind-go="guide:start">Open the Handbook</button><button data-ind="replay">Replay induction</button></div></div>${inductSteps.map((s, i) => `<details class="ind-step ok"><summary><i>✓</i>${esc(s.t)}</summary>${inductBody(s)}</details>`).join('')}</div>`;
  return `<div class="induct pad"><div class="ind-top"><div><small>INDUCTION · FIRST SHIFT · SITE K-17</small><b>Welcome, ${esc(opName().toUpperCase())}</b><span class="muted">Your Security Officer is D. Quill. Each step issues the apps it needs.</span></div><div class="ind-meter"><b>${IND.i}/${n}</b><i><i style="width:${(IND.i / n) * 100}%"></i></i></div></div>
  ${inductSteps.map((s, i) => (i === IND.i ? `<section class="ind-step on"><h3><i>${i + 1}</i>${esc(s.t)}</h3>${inductBody(s)}${s.id === 'nda' ? ndaHtml() : ''}</section>` : `<div class="ind-step ${i < IND.i ? 'ok' : 'todo'}"><i>${i < IND.i ? '✓' : i + 1}</i>${esc(s.t)}</div>`)).join('')}
  <p class="ind-skip muted small">Been here before? <button data-ind="skip">${IND.skipAsk ? 'Press again to skip induction' : 'Skip induction'}</button></p></div>`;
}
const inductBody = s =>
  `<p class="ind-why">“${esc(s.why)}” <small>— D. Quill</small></p><ol class="ind-how">${s.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol>${s.go ? `<div class="ind-btns">${s.go.map(([l, a]) => `<button class="action" data-ind-go="${a}">${esc(l)}</button>`).join('')}</div>` : ''}`;

document.addEventListener('click', e => {
  if (e.target.closest('#inductPill')) return openApp('induct');
  const g = e.target.closest('[data-ind-go]');
  if (g) return inductGo(g.dataset.indGo);
  const b = e.target.closest('[data-ind]');
  if (!b) return;
  if (b.dataset.ind === 'skip') {
    if (!IND.skipAsk) {
      IND.skipAsk = true;
      return refreshApp('induct');
    }
    logAccess('INDUCTION', 'Skipped by operator', { src: 'SECURITY OFFICE' });
    inductEnd(true);
  }
  if (b.dataset.ind === 'replay') {
    Object.assign(IND, { on: true, i: 0, skipAsk: false, locked: false, read: false });
    save();
    inductStart(0);
    refreshApp('induct');
    inductPill();
  }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-nda]');
  if (!f) return;
  e.preventDefault();
  const v = f.n.value.trim();
  if (v.toLowerCase() !== opName().toLowerCase()) return toast('SIGN WITH YOUR SURNAME, AS ON YOUR CARD');
  IND.nda = v.toUpperCase();
  IND.ndaAt = zNow();
  save();
  logAccess('NDA', 'Form K-4 signed', { src: 'SECURITY OFFICE' });
  inductTick();
});
window.addEventListener('load', () => {
  // no app you have not been issued opens while induction runs
  const oa = openApp;
  openApp = function (id) {
    if (inductLocked(id)) {
      toast('NOT ISSUED YET · FINISH INDUCTION STEP ' + (IND.i + 1));
      return oa('induct');
    }
    return oa(id);
  };
  // the conduct rules count as read once that page is open
  const og = openGuide;
  openGuide = function (sec) {
    og(sec);
    if (IND.on && guideSec === 'conduct' && !IND.read) {
      IND.read = true;
      save();
    }
  };
  for (const f of ['spotCheck', 'ntkAsk']) {
    const orig = window[f];
    if (typeof orig === 'function') window[f] = (...a) => (IND.on ? undefined : orig(...a));
  }
  inductStyle();
  // first sign-in: open induction as soon as the workstation is unlocked
  const first = setInterval(() => {
    if (isLocked()) return;
    clearInterval(first);
    if (IND.on && IND.i === 0 && !IND.nda) openApp('induct');
    if (IND.on) inductStart(IND.i);
  }, 500);
  setInterval(inductTick, 1000);
});
