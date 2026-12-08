// Room 4-11 terminal, evidence on calls, the night shift and the redaction desk. Data: js/data/desk.js.
// Loaded after js/intel.js.

Object.assign(progress, { statements: [], redactions: {} }, { ...progress });

// ================= Room 4-11 terminal =================
const sl4Open = () => stage() >= 2 && (progress.theories.includes('t-room') || progress.doorFlags.includes('a-478'));
function sl4App() {
  const ok = sl4Open();
  return `<div class="terminal sl4"><pre>${ok ? 'k17-sl4-11 / JANUS LEGACY INSTANCE / LC-11\nNo login required. You were expected.\n\nType help.\n' : 'ssh: connect to host k17-sl4-11: No route to host\n\nThe room has to be proved before the route opens.\n(Restore 0x01 and 0x02, then tie room 4-11 on the Evidence Board or flag op-47-8 in the door log.)\n'}</pre>
 <div class="sl4-ghost" aria-live="polite"></div><form><span>op@k17-sl4-11:~$</span><input aria-label="Room 4-11 command" autocomplete="off" spellcheck="false"${ok ? '' : ' disabled'}><button type="submit"${ok ? '' : ' disabled'}>↵</button></form></div>`;
}
function janus(q) {
  const [c, ...rest] = q.trim().split(/\s+/),
    cmd = c.toLowerCase(),
    s = stage();
  if (janusCmds[cmd]) return janusCmds[cmd](s);
  const text = cmd === 'ask' ? rest.join(' ') : q,
    hit = janusAsk.find(([re]) => re.test(text));
  return hit ? hit[1] : 'We heard you. We heard you eleven minutes ago.';
}
document.addEventListener(
  'submit',
  e => {
    const w = e.target.closest('.window[data-id="sl4"]');
    if (!w) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const inp = e.target.querySelector('input'),
      q = inp.value.trim();
    inp.value = '';
    w.querySelector('.sl4-ghost').textContent = '';
    if (!q) return;
    const p = w.querySelector('pre');
    p.textContent += `op@k17-sl4-11:~$ ${q}\n[${zAhead(660)} +660] ${janus(q)}\n`;
    p.scrollTop = p.scrollHeight;
    logAccess('REMOTE', 'k17-sl4-11 / ' + q.slice(0, 24), { flag: 'Session on a decommissioned host' });
  },
  true
);
// it answers before you finish: once what you type starts a known command, the reply is already there
document.addEventListener('input', e => {
  const w = e.target.closest('.window[data-id="sl4"]');
  if (!w) return;
  const v = e.target.value.trim().toLowerCase();
  const hit = v.length >= 3 && Object.keys(janusCmds).find(k => k.startsWith(v) && k !== v);
  w.querySelector('.sl4-ghost').textContent = hit
    ? `↳ already answered: ${janusCmds[hit](stage()).split('\n')[0]}`
    : '';
});
// the Secure Terminal gains: ssh k17-sl4-11
addEventListener('load', () => {
  const t = term;
  term = function (w, cmd) {
    if (!/^ssh\b/i.test(cmd.trim())) return t(w, cmd);
    const p = w.querySelector('pre');
    p.textContent += `operator@K17:~$ ${cmd}\n${sl4Open() ? 'Connecting to k17-sl4-11… (opened in a new window)' : 'ssh: connect to host k17-sl4-11: No route to host'}\n`;
    p.scrollTop = p.scrollHeight;
    if (sl4Open()) openApp('sl4');
  };
});

// ================= Evidence on calls =================
const askable = who => (confront[who] || []).filter(x => x.need() && !progress.statements.includes(x.id));
// keep the line open after the last line if there is evidence to put to them
{
  const nl = nextLine;
  nextLine = function () {
    if (call && call.st === 'talk' && !call.lines[call.i] && askable(call.who).length) {
      call.ask = true;
      drawCall();
      return;
    }
    if (call) call.ask = false;
    nl();
  };
}
{
  const dc = drawCall;
  drawCall = function () {
    dc();
    const el = document.getElementById('callUI');
    if (!el || !call || !call.ask) return;
    el.querySelector('.cu-btns')?.insertAdjacentHTML(
      'beforebegin',
      `<div class="cu-ev"><small>PUT EVIDENCE TO THEM</small>${askable(call.who)
        .map(x => `<button data-confront="${x.id}">${esc(x.label)}</button>`)
        .join('')}</div>`
    );
  };
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-confront]');
    if (!b || !call) return;
    e.stopPropagation();
    const x = askable(call.who).find(x => x.id === b.dataset.confront);
    if (!x) return;
    progress.statements.push(x.id);
    save();
    call.lines = [...call.lines, ['you', x.label + '.'], ...x.them.map(t => ['them', t])];
    call.ask = false;
    logAccess('STATEMENT', x.id);
    nextLine();
    refreshApp('casefile');
  },
  true
);
// statements taken show in the Case File
{
  const ca = caseApp;
  caseApp = function () {
    const all = Object.entries(confront)
      .flatMap(([who, xs]) => xs.map(x => ({ ...x, who })))
      .filter(x => progress.statements.includes(x.id));
    return ca().replace(
      '<h3>Case closure</h3>',
      `<h3>Statements</h3>${all.length ? all.map(x => `<div class="memo"><b>${esc(person(x.who)?.name || x.who)} · ${esc(x.label)}</b><p>${esc(x.them.join(' '))}</p></div>`).join('') : '<p class="muted small">None yet. Call someone about evidence you have found: once they have spoken, you can put it to them.</p>'}<h3>Case closure</h3>`
    );
  };
}

// ================= Night shift =================
function shiftCheck() {
  const n = nightShift();
  if (document.body.classList.contains('night') === n) return;
  document.body.classList.toggle('night', n);
  const sub = document.querySelector('.brand-sub');
  if (sub) sub.textContent = `SITE K-17 · ${n ? 'NIGHT SHIFT · A. PETROV' : 'WATCHFLOOR TERMINAL K17-WS-0614'}`;
  if (n) {
    simLog('NIGHT WATCH', 'Shift change. A. Petrov has the watchfloor.');
    storyEvent('night');
  }
}
addEventListener('load', () => {
  shiftCheck();
  setInterval(shiftCheck, 60000);
});

// ================= Redaction desk =================
let relSel = releases[0].id,
  relMarks = {};
const relSegs = r =>
  r.text.split(/\[\[([xe]):(.*?)\]\]/).reduce((a, v, i, arr) => {
    if (i % 3 === 0) {
      if (v) v.split(/(?<=[.,]) /).forEach(t => a.push({ t, k: '' }));
    } else if (i % 3 === 1) a.push({ t: arr[i + 1], k: v });
    return a;
  }, []);
function redactApp() {
  const r = releases.find(x => x.id === relSel),
    segs = relSegs(r),
    done = progress.redactions[r.id],
    m = relMarks[r.id] || (relMarks[r.id] = new Set());
  const list = releases
    .map(x => {
      const d = progress.redactions[x.id];
      return `<button class="${x.id === r.id ? 'on' : ''}" data-rel="${x.id}">${x.id} · ${esc(x.title)} ${d ? (d.under ? '<i class="red">✕</i>' : d.over ? '<i class="amber">~</i>' : '<i class="green">✓</i>') : ''}</button>`;
    })
    .join('');
  return `<div class="pad rd-pad">${header('REVIEW / RELEASE TO THE INDEPENDENT REVIEW', 'Redaction Desk')}
 <div class="toolbar">${list}</div>
 <p class="muted small">Tap text to black it out. Black out <b>how we know</b>: who found it, their name and desk, and the key, database, firmware, buoy or receiver it came through. Keep <b>what we know</b>: what happened, where, when, and the conclusion. Releasing classified text is an infraction; blacking out a fact hides evidence.</p>
 <div class="rd-doc"><div class="cls-banner cls-s">SECRET//NOFORN · RELEASE COPY · ${r.id} · FROM <button class="rec-link" data-file="${r.rec}">${r.rec}</button></div><h3>${esc(r.title)}</h3>
 <p>${segs.map((s, i) => `<span class="rd-seg${m.has(i) ? ' rd-on' : ''}${done ? ' rd-' + (s.k === 'x' && !done.marks.includes(i) ? 'miss' : s.k === 'e' && done.marks.includes(i) ? 'over' : 'ok') : ''}" data-rseg="${i}">${esc(s.t)}</span>`).join(' ')}</p></div>
 ${done ? `<p class="${done.under ? 'red' : done.over ? 'amber' : 'green'}">${done.under ? `Released with ${done.under} classified passage${done.under > 1 ? 's' : ''} showing. Infraction logged.` : done.over ? `Released, but ${done.over} fact${done.over > 1 ? 's' : ''} blacked out. The Review cannot see that evidence.` : 'Clean release. The Review has what it needs and nothing it should not.'}</p><button class="action" data-relact="again">Redact again</button>` : `<button class="action" data-relact="send">Release to the Review</button>`}</div>`;
}
function releaseNow() {
  const r = releases.find(x => x.id === relSel),
    segs = relSegs(r),
    m = [...(relMarks[r.id] || [])];
  const under = segs.filter((s, i) => s.k === 'x' && !m.includes(i)).length,
    over = segs.filter((s, i) => s.k === 'e' && m.includes(i)).length;
  progress.redactions[r.id] = { under, over, marks: m, at: Date.now() };
  if (under) {
    progress.infractions.unshift({ at: zNow(), what: `Classified text released in ${r.id}` });
    save();
    pushAlert('SECURITY INFRACTION', `${r.id} released with classified text showing.`);
    storyEvent('infraction:' + progress.infractions.length);
  } else save();
  logAccess('RELEASE', r.id + ' → REVIEW', under ? { flag: 'Classified text released' } : {});
  refreshApp('redact');
  refreshApp('closure');
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-rel],[data-rseg],[data-relact]');
    if (!b || !b.closest('[data-id="redact"]')) return;
    e.stopPropagation();
    if (b.dataset.rel) relSel = b.dataset.rel;
    else if (b.dataset.rseg !== undefined) {
      if (progress.redactions[relSel]) return;
      const m = relMarks[relSel],
        i = +b.dataset.rseg;
      m.has(i) ? m.delete(i) : m.add(i);
    } else if (b.dataset.relact === 'send') return releaseNow();
    else {
      delete progress.redactions[relSel];
      relMarks[relSel] = new Set();
      save();
    }
    refreshApp('redact');
  },
  true
);
// clean releases count as conduct in the closure memo
{
  const cs = closureScore;
  closureScore = function (a) {
    const r = cs(a),
      n = Object.values(progress.redactions).filter(d => !d.under && !d.over).length;
    r.conduct.splice(-1, 0, ['Clean releases to the Review', n * 2, releases.length * 2]);
    r.pts += n * 2;
    r.max += releases.length * 2;
    r.pct = Math.max(0, Math.min(100, Math.round((r.pts / r.max) * 100)));
    const g = closureGrades.find(x => r.pct >= x[0]);
    r.grade = g[1];
    r.verdict = g[2];
    return r;
  };
}
