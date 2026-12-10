// The story's incidents (Batch H): the acts' events open linked incidents on the incident board.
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
  // Act 2: qualified on Air Watch and Site Control, both on station, the first two sealed records open
  await p.evaluate(() => {
    progress.rank = 2;
    progress.open = sealed.slice(0, 2).map(s => s.id);
    ACT().done.watch = true;
    ['air', 'site'].forEach(k => (Q(k).done = true));
    RD().on = ST().on = true;
    openApp('site');
    stormStart(60000, false); // a random incident on the board first
  });
  await p.evaluate(() => (ACT().boAt = Date.now() - 1));
  await p.waitForTimeout(1500);
  ok(
    await p.evaluate(
      () =>
        actCur()?.id === 'blackout' &&
        !!mainsOff &&
        incNow?.kind === 'blackout' &&
        incNow.legs.map(l => l.app).join() === 'site,radar,accesslog' &&
        !!document.querySelector('.window[data-id="site"] .inc-strip')
    ),
    'Act 2: the blackout opens a story incident that takes the board from a random one'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-inc-blackout.png' });
  ok(
    await p.evaluate(() => {
      progress.mainsFixed = true;
      mainsBack('test');
      incTick();
      const power = incNow.legs[0].res === true && incNow.legs[1].res === true && incNow.legs[2].res === null;
      ACT().who = 'petrov';
      incTick();
      return power && !!incNow.over && progress.incs[0].kind === 'blackout' && progress.incs[0].legs.every(l => l.res);
    }),
    'G1 on the switchboard settles the power and the watch; naming who used Hall C closes it'
  );
  // Act 3: the unlisted relay line, once the field trip is done
  await p.evaluate(() => {
    ACT().done.blackout = true;
    progress.open = sealed.slice(0, 3).map(s => s.id);
    progress.rank = 3;
    Q('out').done = true;
    OT().on = true;
    TRIP().seen = ['a', 'b', 'c'];
  });
  await p.waitForTimeout(1500);
  ok(
    await p.evaluate(() => incNow?.kind === 'ch03' && incNow.legs.map(l => l.app).join() === 'out,site,radar'),
    'Act 3: the unlisted line opens a story incident on Outstations, Site Control and Air Watch'
  );
  ok(
    await p.evaluate(() => {
      siteLock('D-05', true);
      incTick();
      const hall = incNow.legs[1].res === true;
      openApp('out');
      outTab = 'relay';
      refreshApp('out');
      document.querySelector('.window[data-id="out"] [data-acttrace]')?.click();
      incTick();
      return (
        hall &&
        ACT().trace &&
        !!incNow.over &&
        progress.incs[0].kind === 'ch03' &&
        progress.incs[0].legs.every(l => l.res)
      );
    }),
    'locking Hall C and tracing the line close it'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
