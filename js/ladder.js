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
        i <= r
          ? i
            ? 'Reached'
            : 'Where everyone starts'
          : `${k.at} points${k.sealed ? ' and all sealed records' : ''}`,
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
