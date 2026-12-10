// Survey Control (tier 5): the duty ladder and the KESTREL read-in gate, dive windows judged from the forecast,
// recovery before anything else, the diagram; then the app issue for a fresh player and the ladders view.
const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h, out = __dirname + '/out'] = process.argv;
  const b = await chromium.launch();
  const mob = +w < 700;
  const p = await b.newPage({ viewport: { width: +w, height: +h }, isMobile: mob, hasTouch: mob });
  await p.addInitScript(
    () => (sessionStorage.setItem('aegis-auth', '1'), localStorage.setItem('aegis-induct', 'skip'))
  );
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url);
  await p.waitForTimeout(1800);
  await p.evaluate(() => (document.querySelector('#lockscreen').style.display = 'none'));
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  await p.evaluate(() => {
    progress.rank = 4;
    ['air', 'site', 'out'].forEach(k => (Q(k).done = true));
    openApp('kes');
  });
  await p.waitForTimeout(300);
  ok(
    await p.evaluate(() => kesMode() === 'rank' && document.querySelectorAll('.ql-need li.no').length === 2),
    'locked without Site Command and the KESTREL read-in'
  );
  ok(
    await p.evaluate(() => {
      Q('cmd').done = true;
      const before = eligibility('KESTREL')[0];
      progress.briefed.push('NIGHTGLASS');
      // a station that stood you down drops your grade, and the refusal says which one
      Object.assign(Q('out'), { done: false, suspended: true });
      const why = eligibility('KESTREL')[1];
      Object.assign(Q('out'), { done: true, suspended: false });
      return (
        before === 'frozen' &&
        /Outstations stood you down/.test(why) &&
        eligibility('KESTREL')[0] === 'brief' &&
        dutyGrade() === 4
      );
    }),
    'KESTREL is offered to a Duty Commander read into NIGHTGLASS'
  );
  await p.evaluate(() => {
    progress.briefed.push('KESTREL');
    closeWindow(windows.get('kes'));
    openApp('kes');
  });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => kesMode() === 'gate' && !!document.querySelector('.ql-gate')), 'then the qualification');
  await p.evaluate(() => {
    Q('kes').done = true;
    closeWindow(windows.get('kes'));
    openApp('kes');
  });
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(() => progress.kes.on && kesOpen()[0]?.kind === 'window' && !!document.querySelector('.ks-dive')),
    'opening takes the desk with a dive window'
  );
  ok(
    await p.evaluate(() => {
      const good = kesSpawn('window'),
        bad = kesSpawn('window');
      good.fc = [2, 3, 3, 5, 6, 6, 5, 4];
      bad.fc = [2, 3, 4, 3, 2, 2, 2, 2];
      kesDo(bad, 'launch');
      kesDo(good, 'launch');
      return !bad.res.ok && good.res.ok && progress.kes.rov === 'down';
    }),
    'launch only when the whole dive is within the limit'
  );
  ok(
    await p.evaluate(() => {
      const t = kesSpawn('dragged');
      kesDo(t, 'repos');
      const u = kesSpawn('swell');
      kesDo(u, 'recover');
      return !t.res.ok && u.res.ok && progress.kes.rov === 'deck';
    }),
    'with the ROV down, recover before the ship moves'
  );
  // the dive plan through the UI: the window opens at +2h, with the 400 m tether
  await p.evaluate(() => {
    progress.kes.rov = 'deck';
    const t = kesSpawn('window');
    t.fc = [4, 5, 3, 2, 3, 5, 6, 6];
    kesDraw(true);
  });
  const wid = await p.evaluate(() => kesOpen()[0].id);
  await p.click(`.window[data-id="kes"] [data-kteth="${wid}:400"]`);
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-kes-plan.png' });
  await p.click(`.window[data-id="kes"] [data-kplan="${wid}:2"]`);
  ok(
    await p.evaluate(() => {
      const ok = kesTasks[0].res?.ok && kesPlanAt > Date.now() && progress.kes.rov === 'deck';
      kesPlanAt = Date.now() - 1;
      kesTick();
      return ok && progress.kes.rov === 'down';
    }),
    'plan the launch for the window, and it launches then'
  );
  ok(
    await p.evaluate(() => {
      const fc = [4, 5, 3, 2, 3, 5, 6, 6],
        a = kesSpawn('window'),
        b = kesSpawn('window'),
        c = kesSpawn('window'),
        d = kesSpawn('window');
      [a, b, c, d].forEach(x => (x.fc = fc));
      d.fc = [4, 4, 3, 4, 2, 4, 3, 5];
      kesPlan(a, 2, 600);
      kesPlan(b, -1);
      kesPlan(c, 0, 400);
      kesPlan(d, -1);
      kesPlanAt = 0;
      return !a.res.ok && /snags/.test(progress.kes.log[3].what) && !b.res.ok && !c.res.ok && d.res.ok;
    }),
    'a long tether, holding through a window and launching into rough water are wrong; no window is hold'
  );
  // the sonar search: sweep lanes, read the shadows, mark the frame
  await p.evaluate(() => {
    progress.kes.rov = 'deck';
    const t = kesSpawn('sonar');
    t.c = [
      { lane: 2, y: 0.3, k: 'frame' },
      { lane: 2, y: 0.7, k: 'drum' },
      { lane: 1, y: 0.5, k: 'rock' }
    ];
    kesDraw(true);
  });
  const nid = await p.evaluate(() => kesOpen()[0].id);
  for (const l of [1, 2]) await p.click(`.window[data-id="kes"] [data-ksweep="${nid}:${l}"]`);
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-kes-sonar.png' });
  await p.click(`.window[data-id="kes"] [data-kmark="${nid}:0"] .tap`);
  ok(await p.evaluate(() => kesTasks[0].res?.ok), 'sweep the lanes and mark the frame by its shadow');
  ok(
    await p.evaluate(() => {
      const t = kesSpawn('sonar');
      t.c = [
        { lane: 1, y: 0.3, k: 'frame' },
        { lane: 1, y: 0.7, k: 'drum' }
      ];
      kesSweep(t, 0);
      kesSweep(t, 1);
      kesSweep(t, 2);
      kesSweep(t, 3);
      kesMark(t, 1);
      return (
        t.swept.length === 3 &&
        !t.res.ok &&
        /half as long/.test(progress.kes.log[0].what) &&
        /wasted/.test(progress.kes.log[0].what)
      );
    }),
    'three passes only; a drum is too short and lane 1 is a wasted pass'
  );
  // a survey run flown by hand through the UI: to the railing on module B and the picture
  await p.evaluate(() => {
    progress.kes.rov = 'down';
    const t = kesSpawn('survey');
    t.tgt = KES_TARGETS[3];
    kesDraw(true);
  });
  const sid = await p.evaluate(() => kesOpen()[0].id);
  for (const d of ['left', 'left', 'down', 'down', 'down', 'down', 'down'])
    await p.click(`.window[data-id="kes"] [data-kfly="${sid}:${d}"]`);
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-kes-fly.png' });
  await p.click(`.window[data-id="kes"] [data-kshot="${sid}"]`);
  ok(await p.evaluate(() => kesTasks[0].res?.ok), 'fly SKATE-4 to the mark and take the picture');
  ok(
    await p.evaluate(() => {
      const fly = (t, ds) => ds.split(' ').forEach(d => !t.res && kesFly(t, d));
      const a = kesSpawn('survey');
      fly(a, 'right right down down down down down down');
      const b = kesSpawn('survey');
      b.tgt = KES_TARGETS[0];
      fly(b, 'left left left left left left left left down down down down down down down down down up');
      kesShot(b);
      const c = kesSpawn('survey');
      fly(c, 'left down down down down down down down down');
      return !a.res.ok && /hatch/.test(progress.kes.log[1].what) && !b.res.ok && b.silt === 1 && c.pos[1] === 32;
    }),
    'the hatch of module C and the seabed are wrong; module B is in the way'
  );
  // the snag: slack first, then back round the side it went; hauling parts it
  ok(
    await p.evaluate(() => {
      const a = kesSpawn('snag');
      a.side = 'left';
      kesSnag(a, 'left');
      const tight = a.ten > KES_SNAG.start;
      kesSnag(a, 'slack');
      kesSnag(a, 'right');
      kesSnag(a, 'left');
      const b = kesSpawn('snag');
      kesSnag(b, 'haul');
      return tight && a.res.ok && !b.res.ok && progress.kes.rov === 'deck';
    }),
    'a snag: pay out slack, fly back round; hauling parts the tether'
  );
  ok(
    await p.evaluate(() => {
      progress.kes.rov = 'down';
      const t = kesSpawn('snag');
      t.ten = 99;
      kesTick();
      const parted = t.res && !t.res.ok;
      const u = kesSpawn('survey');
      kesTick();
      return parted && u.res?.gone;
    }),
    'a snag left alone parts; a survey closes once the ROV is up'
  );
  // guided drills: a quiet station, a coach that points at each step, nothing counts, the shift comes back
  const drills = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)),
      until = async f => {
        for (let i = 0; i < 40 && !f(); i++) await wait(100);
        return !!f();
      },
      q = s => windows.get('kes').querySelector(s),
      tap = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true })),
      keep = kesTasks.length,
      score = [progress.kes.ok, progress.kes.bad],
      out = {};
    kesTab = 'drill';
    kesDraw(true);
    out.list = document.querySelectorAll('.rd-drill').length === KES_DRILLS.length;
    for (const x of KES_DRILLS) {
      tap(q(`[data-kdrill="${x.id}"]`));
      out[x.id + 'Quiet'] = kesTasks.length === 1;
      for (let n = 0; n < 40 && !kesDrill.end; n++) {
        if (!(await until(() => q('.rd-hl') || kesDrill.end))) break;
        const el = q('.rd-hl');
        if (!el) continue;
        if (el.matches('button, [data-kmark]')) tap(el);

        await wait(450);
      }
      out[x.id] = await until(() => progress.kes.drills?.includes(x.id));
      tap(q('[data-kdrill-end]'));
    }
    // a wrong move offers a retry
    tap(q('[data-kdrill="snag"]'));
    await wait(100);
    tap(q('[data-ksnag$=":haul"]'));
    out.retry = await until(() => q('.rd-coach.bad [data-kdrill="snag"]'));
    tap(q('[data-kdrill-end]'));
    out.counted = progress.kes.ok !== score[0] || progress.kes.bad !== score[1];
    out.back = !kesDrill && kesTasks.length === keep && kesTab === 'drill';
    kesTab = 'dive';
    return out;
  });
  const drillsOk =
    drills.list &&
    ['plan', 'fly', 'snag', 'sonar'].every(k => drills[k] && drills[k + 'Quiet']) &&
    drills.retry &&
    !drills.counted &&
    drills.back;
  if (!drillsOk) console.log(JSON.stringify(drills));
  ok(drillsOk, 'drills: each runs to done on a quiet station, a wrong move offers a retry, nothing counts');
  // handing back shows the end-of-shift report; medals
  ok(
    await p.evaluate(() => {
      const q = s => windows.get('kes').querySelector(s),
        tap = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const pre = progress.kes.feats || {};
      progress.kes.on = true;
      progress.kes.feats = {};
      progress.kes.w = {
        at: Date.now() - 600000,
        calls: [...Array(8).fill({ k: 'window', ok: true }), { k: 'snag', ok: false }, { k: 'sonar', ok: false }]
      };
      kesDraw(true);
      tap(q('[data-kdesk]'));
      const rep =
        !progress.kes.on &&
        q('.rd-grade')?.textContent === 'B' &&
        q('.rd-report').querySelectorAll('li').length === 2 &&
        !progress.kes.w;
      const got = MEDALS.find(m => m.id === 'kesclean').got();
      tap(q('.rd-report [data-kdesk]'));
      const again = progress.kes.on && !kesReport && !!progress.kes.w && !q('.rd-report');
      progress.kes.feats = {};
      stFeats({ calls: Array(9).fill({ k: 'x', ok: true }) }, kesFeat);
      const clean = progress.kes.feats.clean;
      progress.kes.feats = {};
      return rep && !got && again && clean && pre.fly && pre.sonar && !pre.snag;
    }),
    'hand-back: report with grade and tips; medals from live feats and an A shift'
  );
  await p.click('.window[data-id="kes"] [data-ktab="weather"]');
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(() => document.querySelectorAll('.ks-fc .dive').length === 3),
    'the Weather tab (side nav in the console layout) marks the dive hours'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-kes.png' });
  // a fresh player: apps are issued as they rise, and Mission Control shows the ladders
  ok(
    await p.evaluate(() => {
      settings.issue = 'rank';
      progress.rank = 0;
      progress.apps = [];
      progress.issued = null;
      issueTick();
      const hidden = getComputedStyle(document.querySelector('.icons [data-shortcut="imagery"]')).display === 'none';
      openApp('imagery');
      const redirected = active === 'mission' && !!document.querySelector('.ladders .ld-rung.cur');
      progress.rank = 1;
      issueTick();
      return hidden && redirected && appIssued('imagery') && progress.issued.includes('imagery');
    }),
    'apps are hidden until issued, and issued with the rank'
  );
  // ranks need more than points, and a promotion shows the card without blocking the desk
  ok(
    await p.evaluate(() => {
      const need = rankNeed(3)
        .map(([t]) => t)
        .join();
      // a card already up (a time-of-day medal such as Night Owl) goes first: close it
      for (let i = 0; i < 5 && document.querySelector('#promo'); i++)
        document.querySelector('[data-promo="ok"]').click();
      promote('rank', 2);
      const card = document.querySelector('#promo .pr-name')?.textContent,
        passes = getComputedStyle(document.querySelector('#promo')).pointerEvents === 'none';
      document.querySelector('[data-promo="ok"]').click();
      return (
        /sealed record/.test(need) &&
        /theory/.test(need) &&
        card === ranks[2].name &&
        passes &&
        !document.querySelector('#promo')
      );
    }),
    'rank needs sealed records and theories; the promotion card shows and closes'
  );
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
