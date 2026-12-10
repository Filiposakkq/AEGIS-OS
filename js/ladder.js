// Progression: apps issued as you rise, the duty grade, and the ladders view (Mission Control, Handbook).
// Data: js/data/ladder.js. Desk qualifications: js/quals.js.

const dutyGrade = () => {
  const i = DUTY_DESKS.findIndex(k => !Q(k).done);
  return i < 0 ? DUTY_DESKS.length : i;
};
// what an app still needs, as short lines; [] = issued
function appNeeds(id) {
  const r = APP_ISSUE[id.split(':')[0]];
  if (!r) return [];
  if (r.desk) return qualOpen(r.desk) ? [] : qualMissing(r.desk).filter(Boolean);
  if (r.story && stage() >= r.story) return [];
  return [
    r.rank && progress.rank < r.rank && `Case rank <b>${ranks[r.rank].name}</b>`,
    r.comp && !isReadIn(r.comp) && `A <b>${r.comp}</b> read-in (Security Office)`,
    r.stage && stage() < r.stage && 'Later in the review',
    r.after && stage() < r.after && `Sealed record <b>${sealed[r.after - 1].id}</b> restored`
  ].filter(Boolean);
}
// apps you opened before the ladder existed stay yours
const appIssued = id => settings.issue === 'all' || progress.apps.includes(id.split(':')[0]) || !appNeeds(id).length;

// hide what is not issued yet from the rail, the phone home screen and the start menu
function issueStyle() {
  let st = document.getElementById('issueStyle');
  if (!st) {
    st = document.head.appendChild(document.createElement('style'));
    st.id = 'issueStyle';
  }
  const ids = Object.keys(APP_ISSUE).filter(id => apps[id] && !appIssued(id)),
    empty = appGroups.filter(([, g]) => g.every(id => ids.includes(id))).map(([g]) => g);
  st.textContent = ids.length
    ? [
        ...ids.map(id => `.icons [data-shortcut="${id}"],#startitems [data-open="${id}"]`),
        ...empty.map(g => `.icons .rail-h[data-group="${g}"]`)
      ].join(',') + '{display:none!important}' // beats the phone grid tiles
    : '';
}
// announce each app the moment it is issued
function issueTick() {
  const now = Object.keys(APP_ISSUE).filter(id => apps[id] && appIssued(id)),
    had = (progress.issued ||= now);
  const fresh = now.filter(id => !had.includes(id));
  if (fresh.length) {
    progress.issued = now;
    save();
    for (const id of fresh)
      APP_ISSUE[id].stage
        ? pushAlert('NEW ON YOUR DESKTOP', `${apps[id][0]} appeared. Nobody issued it.`)
        : pushAlert(
            'APP ISSUED',
            `${apps[id][0]} is on your workstation.${typeof guideHow !== 'undefined' && guideHow[id] ? ' Try: ' + guideHow[id][1][0] : ''}`
          );
  }
  issueStyle();
}

// ---------- rank insignia: chevrons for case rank on your badge and the lock screen ----------
const rankPips = () =>
  `<div class="badge-rank" title="${esc(ranks[progress.rank].name)}">${'<i></i>'.repeat(progress.rank) || '<span>TRAINEE</span>'}</div>`;
function lockRank() {
  const c = document.querySelector('#lockscreen .card');
  if (!c) return;
  let el = c.querySelector('.lk-rank');
  if (!el) (el = document.createElement('div')).className = 'lk-rank';
  c.querySelector('h2')?.after(el);
  const html = `${progress.rank ? rankPips() : ''}<span>A-7742-06 · ${esc(ranks[progress.rank].name)} · ${esc(DUTY[dutyGrade()].name)}</span>`;
  if (el.innerHTML !== html) el.innerHTML = html;
}
every(lockRank, 2000);

// ---------- career record: a SECRET printout of everything you have done, from Print & Burn ----------
function careerHtml() {
  const got = progress.medals || [],
    quals = DUTY_DESKS.filter(k => Q(k).done).map(k => QUALS[k].name),
    inf = progress.infractions || [];
  const row = (k, v) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`;
  return `<div class="rec-outer"><div class="rec-wrap"><article class="doc"><div class="cls-banner cls-s">SECRET//NOFORN</div>
 <div class="doc-head"><div class="doc-org"><img src="img/aegis-logo.png" alt=""><div><b>AEGIS DIRECTORATE</b><small>INDEPENDENT REVIEW · SITE K-17</small></div></div><div class="doc-ref"><b>CAREER RECORD</b><small>A-7742-06 · printed ${esc(zNow())}</small></div></div>
 <h1>OPERATOR A-7742-06</h1><div class="doc-subject">${esc(WHO_YOU_ARE)}</div>
 <table class="doc-meta2">${row('Case rank', `${progress.rank ? rankPips() : ''} ${esc(ranks[progress.rank].name)}`)}${row('Duty grade', esc(DUTY[dutyGrade()].name))}${row('Qualified on', quals.length ? quals.map(esc).join(', ') : 'No station yet')}${row('Read into', (progress.briefed || []).length ? progress.briefed.map(esc).join(', ') : 'None')}${row('Records read', `${progress.seen.filter(isRecord).length} / ${data.length + sealed.length}`)}${row('Sealed records restored', `${stage()} / ${sealed.length}`)}${row('Board theories proven', `${(progress.theories || []).length} / ${theories.length}`)}${row('Score', score())}${progress.spy === 'expose' ? row('Security Office', 'Commended: information that led to a detention on the night watch (D. Quill)') : ''}</table>
 ${finalLink()}
 <h3>Medals and desk items</h3>${
   got.length
     ? `<div class="medal-desk">${MEDALS.filter(m => got.includes(m.id))
         .map(m => `<div class="md-item got">${medalSvg(m, true)}<b>${esc(m.name)}</b></div>`)
         .join('')}</div>`
     : '<p>None yet.</p>'
 }
 ${incLogHtml()}
 <h3>Infractions</h3>${inf.length ? `<ul>${inf.map(x => `<li><b>${esc(x.at || '')}</b> ${esc(x.what || '')}</li>`).join('')}</ul>` : '<p>None on file.</p>'}
 <div class="cls-auth">Kept by: H. Arendt, Independent Review<br>One copy. Return to a container or destroy.</div><div class="cls-banner cls-s">SECRET//NOFORN</div></article></div></div>`;
}
function printCareer() {
  const n = 'PRN-' + (4101 + progress.prints.length);
  progress.prints.unshift({
    n,
    rec: 'CAREER',
    title: 'Career record A-7742-06',
    css: 's',
    banner: 'SECRET//NOFORN',
    at: zNow(),
    t: Date.now(),
    st: 'tray'
  });
  save();
  logAccess('PRINT', 'Career record A-7742-06', {});
  toast(`PRINTING YOUR CAREER RECORD ON ${printRules.printer} · ${n}. COLLECT IT FROM THE TRAY.`);
  windows.get('career') && closeWindow(windows.get('career'));
  makeWindow('career', 'Career record A-7742-06', 'printer', careerHtml(), { width: 760, height: 640 });
  refreshApp('printer');
}
document.addEventListener('click', e => e.target.closest('[data-career]') && printCareer());

// ---------- final report: the whole posting on one card, after the epilogue (js/world.js opens it once) ----------
const REF_WORD = { warm: 'Signed, with a personal note', signed: 'Signed', refused: 'Not signed: missing' };
function finalHtml() {
  const row = (k, v) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`,
    inc = k => {
      const i = (progress.incs || []).find(x => x.kind === k);
      if (!i) return 'Not on file';
      const ok = i.legs.filter(l => l.res).length;
      return `Grade ${incGrade(ok, i.legs.length)} · ${ok} of ${i.legs.length} handled`;
    },
    spy = SPY_CHOICES.find(c => c[0] === progress.spy),
    report = progress.got.includes('fin-proved')
      ? finMessy()
        ? 'Accepted, after the Inspector General read the switch-off incident log'
        : 'Accepted'
      : 'Not ruled on: gaps on the Evidence Board',
    refs = Object.entries(progress.refs || {})
      .map(([m, r]) => row('Reference: ' + mentorShort(m), REF_WORD[r]))
      .join('');
  return `<div class="rec-outer"><div class="rec-wrap"><article class="doc"><div class="cls-banner cls-s">SECRET//NOFORN</div>
 <div class="doc-head"><div class="doc-org"><img src="img/aegis-logo.png" alt=""><div><b>AEGIS DIRECTORATE</b><small>INDEPENDENT REVIEW · SITE K-17</small></div></div><div class="doc-ref"><b>FINAL REPORT</b><small>A-7742-06 · ${esc(zNow())}</small></div></div>
 <h1>OPERATOR A-7742-06</h1><div class="doc-subject">The K-17 posting, from your first login to one month after the switch-off.</div>
 <table class="doc-meta2">${row('Case rank', `${progress.rank ? rankPips() : ''} ${esc(ranks[progress.rank].name)}`)}${row('Duty grade', esc(DUTY[dutyGrade()].name))}${row('The blackout', inc('blackout'))}${row('The relay line', inc('ch03'))}${row('The switch-off', inc('final'))}${refs}${row('Medals and desk items', `${(progress.medals || []).length} of ${MEDALS.length}`)}${row('Petrov', spy ? esc(spy[1]) : 'No choice made')}${row('Module C', ACT().dive === 'inside' ? 'SKATE-4 flew in and stayed' : 'SKATE-4 held outside')}${row('Evidence Board', `${(progress.theories || []).length} of ${theories.length} theories proven`)}${row('Independent Review report', report)}</table>
 <p>${esc(EPI.end)}</p>
 <div class="cls-auth">Signed: H. Arendt, Independent Review<br>One copy. Return to a container or destroy.</div><div class="cls-banner cls-s">SECRET//NOFORN</div></article></div></div>`;
}
function openFinal() {
  windows.get('final') && closeWindow(windows.get('final'));
  makeWindow('final', 'Final report A-7742-06', 'printer', finalHtml(), { width: 760, height: 640 });
}
document.addEventListener('click', e => e.target.closest('[data-final]') && openFinal());
const finalLink = () =>
  progress.finalSeen ? '<p><button class="rec-link" data-final>Open the final report ›</button></p>' : '';

// ---------- medals and desk items ----------
function medalSvg(m, got) {
  const [a, b] = m.c,
    line = got ? '' : ' fill="none" stroke="#6a6560" stroke-dasharray="3 2"',
    f = c => (got ? ` fill="${c}"` : line);
  if (m.shape === 'coin')
    return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"${f(a)}/><circle cx="20" cy="20" r="11"${got ? ` fill="none" stroke="${b}" stroke-width="2"` : line}/><text x="20" y="24" text-anchor="middle" font-size="10" font-weight="700"${got ? ` fill="${b}"` : ' fill="#6a6560"'}>${got ? 'K17' : '?'}</text></svg>`;
  if (m.shape === 'item')
    return `<svg viewBox="0 0 40 40">${m.art.map((d, i) => `<path d="${d}"${f(m.c[i % 2])}/>`).join('')}</svg>`;
  if (m.shape === 'pin')
    return `<svg viewBox="0 0 40 40"><rect x="6" y="14" width="28" height="12" rx="2"${f(b)}/><rect x="10" y="17" width="20" height="6"${f(a)}/>${got ? '' : '<text x="20" y="34" text-anchor="middle" font-size="9" fill="#6a6560">?</text>'}</svg>`;
  return `<svg viewBox="0 0 40 40"><path d="M12 2h16l-4 16h-8z"${f(a)}/><path d="M18 2h4l-1 16h-2z"${f(b)}/><circle cx="20" cy="27" r="10"${f('#d8b24a')}/>${got ? `<path d="M20 21l1.8 3.8 4.2.5-3.1 2.8.8 4.1-3.7-2-3.7 2 .8-4.1-3.1-2.8 4.2-.5z" fill="${b}"/>` : '<text x="20" y="31" text-anchor="middle" font-size="10" fill="#6a6560">?</text>'}</svg>`;
}
function medalsHtml() {
  const have = progress.medals || [];
  return `<div class="medal-desk">${MEDALS.map(m => {
    const got = have.includes(m.id);
    return `<div class="md-item${got ? ' got' : ''}" tabindex="0" title="${esc(m.name + ': ' + m.how)}">${medalSvg(m, got)}<b>${esc(got ? m.name : '?')}</b><small>${esc(got && m.note ? m.note : m.how)}</small></div>`;
  }).join('')}</div>`;
}
// award medals as they are earned; a save from before medals gets the ones it already has, quietly
function medalTick() {
  const now = MEDALS.filter(m => {
    try {
      return m.got();
    } catch (e) {
      return false;
    }
  }).map(m => m.id);
  // 'field' was once also the Outstations medal id: drop it where the field trip was not done
  if (progress.medals?.includes('field') && !now.includes('field'))
    progress.medals = progress.medals.filter(id => id !== 'field');
  if (!progress.medals) {
    progress.medals = now;
    return save();
  }
  const fresh = now.filter(id => !progress.medals.includes(id));
  if (!fresh.length) return;
  progress.medals.push(...fresh);
  save();
  for (const id of fresh) {
    const m = MEDALS.find(x => x.id === id);
    promote('medal', m); // the card says it; no toast on top of it
  }
}
every(medalTick, 3000);

// ---------- the ladders ----------
const ladderApps = test =>
  Object.keys(APP_ISSUE)
    .filter(id => apps[id] && test(APP_ISSUE[id]) && !APP_ISSUE[id].stage)
    .map(
      id =>
        `<button class="ld-app${appIssued(id) ? '' : ' off'}" data-open="${id}" title="${esc(apps[id][0])}">${img(apps[id][1])}<small>${esc(shortName[id] || apps[id][0])}</small></button>`
    )
    .join('');
const rung = (state, name, sub, appsHtml) =>
  `<li class="ld-rung ${state}"><i></i><div><b>${name}</b><small>${sub}</small>${appsHtml ? `<span class="ld-apps">${appsHtml}</span>` : ''}</div></li>`;
const rungState = (i, cur) => (i < cur ? 'done' : i === cur ? 'cur' : i === cur + 1 ? 'next' : 'far');

function laddersHtml() {
  const r = progress.rank,
    g = dutyGrade(),
    s = score();
  const caseL = ranks
    .map((k, i) =>
      rung(
        rungState(i, r),
        k.name,
        i <= r ? (i ? 'Reached' : 'Where everyone starts') : esc(rankNeedTxt(i)),
        ladderApps(x => (x.rank || 0) === i && !x.desk && !x.comp)
      )
    )
    .reverse()
    .join('');
  const dutyL = DUTY.map((d, i) =>
    rung(
      rungState(i, g),
      d.name,
      i
        ? i <= g
          ? 'Qualified'
          : `${QUALS[DUTY_DESKS[i - 1]].name}: case rank ${ranks[QUALS[DUTY_DESKS[i - 1]].rank].name}`
        : d.what,
      i ? ladderApps(x => x.desk === DUTY_DESKS[i - 1]) : ''
    )
  )
    .reverse()
    .join('');
  const comps = ALL_COMPS.filter(c => c !== 'IRON VEIL' && (!compDefs[c].stage || stage() >= compDefs[c].stage));
  const clrL = comps
    .map(c => {
      const st = eligibility(c)[0];
      return rung(
        st === 'in' ? 'done' : st === 'brief' ? 'next' : 'far',
        c,
        `${esc(compDefs[c].kind)} · ${st === 'in' ? 'Read in' : st === 'brief' ? 'Ready: take the briefing' : esc(eligibility(c)[1] || 'Not yet')}`,
        ladderApps(x => x.comp === c || (x.desk && QUALS[x.desk].comp === c))
      );
    })
    .reverse()
    .join('');
  return `<div class="ladders">
 <section class="ld main"><h4>CASE RANK <em>main ladder</em></h4><p class="muted small">Your standing in the investigation. Score ${s}: read records, restore sealed records, prove theories, win cases.</p><ol>${caseL}</ol></section>
 <section class="ld"><h4>DUTY GRADE</h4><p class="muted small">One grade for each station you qualify on, in order. Each station also needs a case rank.</p><ol>${dutyL}</ol></section>
 <section class="ld"><h4>CLEARANCE</h4><p class="muted small">TOP SECRET // SCI is how secret. Each read-in opens one compartment: what you may see inside it.</p><ol>${clrL}<li class="ld-rung done base"><i></i><div><b>TOP SECRET // SCI</b><small>Your clearance, Level 5</small></div></li></ol></section>
</div>`;
}

// ---------- the promotion moment: a card that stamps the new rank or grade, then gets out of the way ----------
const promoQ = [];
function promote(kind, i) {
  promoQ.push([kind, i]);
  // a medal that arrives while a medal card is up joins that card instead of queueing another
  const merge = kind === 'medal' && promoQ[0][0] === 'medal' && document.getElementById('promo');
  if (promoQ.length === 1 || merge) promoShow();
}
function promoShow() {
  const [kind, i] = promoQ[0] || [];
  if (kind === undefined) return;
  promoShow.n = 1; // cards this one stands for (medalShow sets more)
  if (kind === 'medal') return medalShow(i);
  if (kind === 'suspend') return suspendShow(i);
  if (!(kind === 'rank' ? ranks : DUTY)[i]) return promoDone();
  const rank = kind === 'rank',
    name = rank ? ranks[i].name : DUTY[i].name,
    text = (rank ? ranks[i].memo : DUTY[i].what) || '',
    desk = rank ? null : DUTY_DESKS[i - 1],
    issued = Object.keys(APP_ISSUE).filter(id =>
      rank ? APP_ISSUE[id].rank === i && !APP_ISSUE[id].desk : id === QUALS[desk]?.app
    ),
    deskNew = rank ? DUTY_DESKS.filter(k => QUALS[k].rank === i) : [];
  document.getElementById('promo')?.remove();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="promo" class="promo ${kind}" role="status" aria-live="polite"><div class="pr-card">
 <small>${rank ? 'CASE RANK · PROMOTION' : 'DUTY GRADE · QUALIFIED'}</small>
 <div class="pr-chev" aria-hidden="true">${'<i></i>'.repeat(i)}</div>
 <b class="pr-name">${esc(name)}</b><span class="pr-stamp" aria-hidden="true">${rank ? 'PROMOTED' : 'QUALIFIED'}</span>
 <p>${esc(text)}</p>
 ${issued.length ? `<div class="pr-apps"><small>NOW ON YOUR WORKSTATION</small>${issued.map(id => `<span>${img(apps[id][1])}${esc(apps[id][0])}</span>`).join('')}</div>` : ''}
 ${deskNew.length ? `<p class="pr-desk">Opens the qualification for <b>${deskNew.map(k => esc(QUALS[k].name)).join(', ')}</b>.</p>` : ''}
 <div class="pr-btns"><button data-promo="ladders">See your ladders</button><button class="action" data-promo="ok">Continue</button></div>
 </div></div>`
  );
  if (audioOn) snd.play('promote');
  clearTimeout(promoShow.t);
  promoShow.t = setTimeout(promoDone, 9000);
}
// stood down from a desk: the same card, in red, with what to do
function suspendShow(k) {
  const d = QUALS[k];
  document.getElementById('promo')?.remove();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="promo" class="promo suspend" role="status" aria-live="polite"><div class="pr-card">
 <small>DUTY GRADE · ${esc(d.name.toUpperCase())}</small>
 <b class="pr-name">STOOD DOWN</b><span class="pr-stamp" aria-hidden="true">SUSPENDED</span>
 <p>Three infractions on ${esc(d.name)}. Your duty grade is now ${esc(DUTY[dutyGrade()].name)}. Fly a new check ride with ${esc(d.mentorName.split(',')[0])} to get the station back.</p>
 <div class="pr-btns"><button data-promo="ladders">See your ladders</button><button class="action" data-promo="ok">Continue</button></div>
 </div></div>`
  );
  clearTimeout(promoShow.t);
  promoShow.t = setTimeout(promoDone, 9000);
}
// a medal or desk item: the same card, with the item instead of chevrons; several at once share one card
function medalShow(m) {
  const ms = [];
  for (const [k, x] of promoQ) {
    if (k !== 'medal') break;
    ms.push(x);
  }
  promoShow.n = ms.length;
  document.getElementById('promo')?.remove();
  document.body.insertAdjacentHTML(
    'beforeend',
    ms.length > 1
      ? `<div id="promo" class="promo medal" role="status" aria-live="polite"><div class="pr-card">
 <small>FOR YOUR DESK · ${ms.length} NEW</small>
 <div class="pr-many">${ms.map(x => `<div><span aria-hidden="true">${medalSvg(x, true)}</span><b>${esc(x.name)}</b><small>${esc(x.how)}</small></div>`).join('')}</div>
 <span class="pr-stamp" aria-hidden="true">AWARDED</span>
 <div class="pr-btns"><button data-promo="ladders">See your desk</button><button class="action" data-promo="ok">Continue</button></div>
 </div></div>`
      : `<div id="promo" class="promo medal" role="status" aria-live="polite"><div class="pr-card">
 <small>FOR YOUR DESK · ${esc(m.shape === 'medal' ? 'MEDAL' : m.shape === 'coin' ? 'CHALLENGE COIN' : 'PIN')}</small>
 <div class="pr-medal" aria-hidden="true">${medalSvg(m, true)}</div>
 <b class="pr-name">${esc(m.name)}</b><span class="pr-stamp" aria-hidden="true">AWARDED</span>
 <p>${esc(m.how)}</p>
 <div class="pr-btns"><button data-promo="ladders">See your desk</button><button class="action" data-promo="ok">Continue</button></div>
 </div></div>`
  );
  if (audioOn) snd.play('promote');
  clearTimeout(promoShow.t);
  promoShow.t = setTimeout(promoDone, 7000);
}
function promoDone() {
  document.getElementById('promo')?.remove();
  promoQ.splice(0, promoShow.n || 1);
  promoShow.n = 0;
  if (promoQ.length) setTimeout(promoShow, 400);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-promo]');
  if (!b) return;
  promoDone();
  if (b.dataset.promo === 'ladders') openApp('mission');
});
addEventListener('keydown', e => e.key === 'Escape' && document.getElementById('promo') && promoDone());

addEventListener('load', () => {
  const oa = openApp;
  openApp = function (id) {
    if (apps[id.split(':')[0]] && !appIssued(id)) {
      toast(
        'NOT ISSUED YET · ' +
          appNeeds(id)
            .join(' · ')
            .replace(/<[^>]+>/g, '')
      );
      return oa('mission');
    }
    return oa(id);
  };
  issueTick();
  every(issueTick, 2000);
});
