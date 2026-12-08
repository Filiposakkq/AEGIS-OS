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
    r.stage && stage() < r.stage && 'Later in the review'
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
  const ids = Object.keys(APP_ISSUE).filter(id => apps[id] && !appIssued(id));
  st.textContent = ids.length
    ? ids.map(id => `.icons [data-shortcut="${id}"],#startitems [data-open="${id}"]`).join(',') +
      '{display:none!important}' // beats the phone grid tiles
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
        : pushAlert('APP ISSUED', `${apps[id][0]} is now on your workstation.`);
  }
  issueStyle();
}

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
 <section class="ld"><h4>DUTY GRADE</h4><p class="muted small">One grade for each facility desk you qualify on, in order. Each desk also needs a case rank.</p><ol>${dutyL}</ol></section>
 <section class="ld"><h4>CLEARANCE</h4><p class="muted small">TOP SECRET // SCI is how secret. Each read-in opens one compartment: what you may see inside it.</p><ol>${clrL}<li class="ld-rung done base"><i></i><div><b>TOP SECRET // SCI</b><small>Your clearance, Level 5</small></div></li></ol></section>
</div>`;
}

// ---------- the promotion moment: a card that stamps the new rank or grade, then gets out of the way ----------
const promoQ = [];
function promote(kind, i) {
  promoQ.push([kind, i]);
  if (promoQ.length === 1) promoShow();
}
function promoShow() {
  const [kind, i] = promoQ[0] || [];
  if (kind === undefined) return;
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
function promoDone() {
  document.getElementById('promo')?.remove();
  promoQ.shift();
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
