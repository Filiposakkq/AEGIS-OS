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
