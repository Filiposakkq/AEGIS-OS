// Qualification for the facility desks: the gate after rank, the simulator streak, the read-in quiz and signature,
// the check ride (a failed ride waits, a passed one issues the desk), and nothing in training counting for real.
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
    progress.rank = 2;
    openApp('site');
  });
  await p.waitForTimeout(300);
  ok(
    await p.evaluate(
      () => qualMode('site') === 'rank' && /Qualified on/.test(document.querySelector('.ql-need')?.textContent)
    ),
    'Site Control waits for the Air Watch qualification (duty ladder)'
  );
  await p.evaluate(() => {
    Q('air').done = true;
    closeWindow(windows.get('site'));
    openApp('site');
  });
  await p.waitForTimeout(400);
  ok(
    await p.evaluate(() => qualMode('site') === 'gate' && !!document.querySelector('.ql-gate') && !progress.site.on),
    'rank alone shows the qualification gate'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-qual.png' });
  // 1 simulator: a wrong call resets the streak, five right in a row pass
  await p.click('.window[data-id="site"] [data-qsim]');
  ok(
    await p.evaluate(() => qualMode('site') === 'sim' && !!document.querySelector('.ql-banner.sim')),
    'simulator runs'
  );
  ok(
    await p.evaluate(() => {
      const inf = progress.infractions.length,
        n = progress.site.ok;
      qualScore('site', true);
      qualScore('site', true);
      siteLock('D-02', true);
      siteLock('D-02', false);
      const reset = Q('site').streak === 0;
      for (let i = 0; i < 5; i++) qualScore('site', true);
      return reset && Q('site').sim && progress.infractions.length === inf && progress.site.ok === n;
    }),
    'simulator: a mistake resets the streak, costs nothing, five in a row pass'
  );
  // 2 read-in: signing needs every answer right
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(() => windows.get('site').querySelector('[data-qsign]')?.disabled),
    'cannot sign before the quiz'
  );
  for (const [i, x] of (await p.evaluate(() => QUALS.site.q.map(q => q.ok))).entries())
    await p.click(`.window[data-id="site"] [data-qans="site:${i}:${x}"]`);
  await p.click('.window[data-id="site"] [data-qsign]');
  ok(await p.evaluate(() => Q('site').read && qualStep('site') === 3), 'read in');
  // 3 check ride: 3 of 5 fails and waits; 4 of 5 passes and issues the desk
  await p.click('.window[data-id="site"] [data-qride]');
  ok(
    await p.evaluate(() => {
      for (const r of [true, false, true, false, true]) qualScore('site', r);
      return qualMode('site') === 'gate' && Q('site').rideNext > Date.now();
    }),
    'a failed ride waits ten minutes'
  );
  ok(
    await p.evaluate(() => {
      Q('site').rideNext = 0;
      refreshApp('site');
      windows.get('site').querySelector('[data-qride]').click();
      for (const r of [true, true, false, true, true]) qualScore('site', r);
      return qualMode('site') === 'live' && siteIssued() && progress.site.on;
    }),
    'a passed ride issues the desk'
  );
  ok(
    await p.evaluate(() => {
      const [pass, fail] = progress.reviews;
      return (
        progress.reviews.length === 2 &&
        /passed, 4 of 5/.test(pass.subject) &&
        /not passed, 3 of 5/.test(fail.subject) &&
        (fail.body.match(/✗/g) || []).length === 2 &&
        inbox()[0].key === pass.key
      );
    }),
    'the mentor writes up each ride, call by call, in the inbox'
  );
  ok(
    await p.evaluate(() => {
      progress.rank = 1;
      Q('air').done = false;
      return qualMode('air') === 'gate' && JSON.stringify(taskList()).includes('Qualify for Air Watch');
    }),
    'the task list points at the next step'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
