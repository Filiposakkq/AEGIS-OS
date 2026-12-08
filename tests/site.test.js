// Site Control (tier 2): rank gate, taking the desk, alarms right/wrong/missed, escape routes, op-47-8 undoing
// your lock on 4-11, the generator test, camera skew, score.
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
    progress.rank = 1;
    openApp('site');
  });
  await p.waitForTimeout(300);
  ok(
    await p.evaluate(() => !!document.querySelector('.rd-closed') && !progress.site.on),
    'locked below SENIOR ANALYST'
  );
  await p.evaluate(() => {
    closeWindow(windows.get('site'));
    progress.rank = 2;
    openApp('site');
  });
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(() => progress.site.on && siteOpen().length === 1 && !!document.querySelector('.st-alarm')),
    'opening takes the desk with one alarm'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-site.png' });
  // answer through the UI
  const answer = (kind, act) =>
    p.evaluate(
      ([kind, act]) => {
        const a = siteSpawn(kind);
        siteTab = 'alarms';
        siteDraw(true);
        windows.get('site').querySelector(`[data-sal="${a.id}"][data-sact="${act}"]`).click();
        return a.res.ok;
      },
      [kind, act]
    );
  ok(await answer('held', 'secure'), 'held door: secure is right');
  ok(await answer('tailgate', 'report'), 'tailgate: report is right');
  ok(!(await answer('hot', 'log')), 'hot inlet: log is wrong');
  ok(await answer('dip', 'log'), 'mains dip: log is right');
  // a perimeter alarm left for four minutes is missed, and an infraction
  ok(
    await p.evaluate(() => {
      const a = siteSpawn('held'),
        n = progress.infractions.length;
      a.born -= SITE_MISS_MS + 1000;
      siteTick();
      return a.res.act === 'missed' && progress.infractions.length === n + 1;
    }),
    'missed perimeter alarm is an infraction'
  );
  // locking an escape route
  ok(
    await p.evaluate(() => {
      const n = progress.infractions.length;
      siteLock('D-02', true);
      return progress.infractions.length === n + 1 && progress.site.locks['D-02'];
    }),
    'locking an escape route is an infraction'
  );
  // op-47-8 releases your lock on 4-11
  ok(
    await p.evaluate(() => {
      siteLock('D-10', true);
      siteTimers.d10 = Date.now() - 1;
      siteTick();
      return !progress.site.locks['D-10'] && ST().log[0].note === 'op-47-8';
    }),
    'op-47-8 undoes the 4-11 lock'
  );
  // generator test: counts once a day, and Varga calls
  ok(
    await p.evaluate(() => {
      const k = progress.site.ok;
      siteGen = Date.now() - SITE_GEN_MS - 1;
      siteTick();
      siteGen = Date.now() - SITE_GEN_MS - 1;
      siteTick();
      return progress.site.gen === siteToday() && progress.site.ok === k + 1;
    }),
    'generator test counts once a day'
  );
  // camera skew is shown once Sublevel 4 is known, and flagging it calls Rusk
  await p.evaluate(() => {
    progress.doorFlags.push('a-voss');
    siteTab = 'doors';
    siteDraw(true);
  });
  ok(await p.evaluate(() => /\+660\.0 s/.test(windows.get('site').textContent)), 'CAM-10 runs 660 s ahead');
  await p.click('.window[data-id="site"] [data-sskew]');
  ok(await p.evaluate(() => progress.site.skew && score() > 0), 'skew flagged');
  for (const t of ['power', 'time']) {
    await p.evaluate(t => {
      siteTab = t;
      siteDraw(true);
    }, t);
    ok(await p.evaluate(() => !!windows.get('site').querySelector('.st-table')), t + ' tab draws');
  }
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
