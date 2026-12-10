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
  // a reload mid-incident: the board comes back with the same id, and the mains are still lost
  const id = await p.evaluate(() => (save(), incNow.id));
  await p.reload();
  await p.waitForTimeout(1800);
  await p.evaluate(() => (document.querySelector('#lockscreen').style.display = 'none'));
  ok(
    await p.evaluate(
      id =>
        incNow?.id === id &&
        incNow.kind === 'blackout' &&
        incNow.legs.length === 3 &&
        incNow.legs.every(l => l.res === null) &&
        !!mainsOff,
      id
    ),
    'J1: after a reload the blackout incident is still on the board, and the mains are still lost'
  );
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
  ok(
    await p.evaluate(() => {
      const [a, m] = progress.reviews,
        box = inbox().map(x => x.key);
      return (
        m.desk === 'DIRECTOR' &&
        a.desk === 'REVIEW' &&
        /3 of 3 handled/.test(m.subject) &&
        /G1 on the switchboard/.test(m.body) &&
        /✓ Site power/.test(m.body) &&
        trustOf('varga') === 1 &&
        box.includes(a.key) &&
        box.includes(m.key)
      );
    }),
    'Varga and Arendt write about the blackout; Varga trusts you more for a clean one'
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
  // Final act: every station on watch, then Start the switch-off in Mission Control
  await p.evaluate(() => {
    Object.assign(ACT().done, { relay: true, inquiry: true });
    progress.open = sealed.map(s => s.id);
    progress.rank = 4;
    progress.briefed.push('NIGHTGLASS', 'KESTREL');
    ['cmd', 'kes'].forEach(k => (Q(k).done = true));
    [RD, ST, OT, CM, KS].forEach(s => (s().on = true));
    Object.assign(CM(), { evac: false, lock: false });
    openApp('mission');
  });
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.window[data-id="mission"] [data-actgo]').click());
  await p.evaluate(() => openApp('cmd'));
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(
      () =>
        incNow?.kind === 'final' &&
        incNow.legs.map(l => l.app).join() === 'site,radar,out,cmd,kes' &&
        /ROOM 4-11 DARK AT/.test(document.querySelector('.window[data-id="cmd"] .inc-strip')?.textContent)
    ),
    'Final act: starting the switch-off opens a story incident on all five stations, counting down to dark'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-inc-final.png' });
  // J3: Site Control checks CAM-10 before dark
  ok(
    await p.evaluate(() => {
      openApp('site');
      siteTab = 'plan';
      siteLvl = 4;
      refreshApp('site');
      document
        .querySelector('.window[data-id="site"] [data-scam="CAM-10"]')
        ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return !!ACT().cam10 && incNow.legs[0].res === null;
    }),
    'J3: checking CAM-10 during the countdown is Site Control’s part'
  );
  await p.evaluate(() => (ACT().off = Date.now() - 1));
  await p.waitForTimeout(1500);
  ok(
    await p.evaluate(() => {
      incTick();
      const wait = incNow.legs[2].res === null;
      openApp('out');
      outTab = 'relay';
      refreshApp('out');
      document.querySelector('.window[data-id="out"] [data-actline]')?.click();
      return wait && !!ACT().line && incNow.legs[2].res === true;
    }),
    'J3: after dark the North Relay confirms NG-CH03 is still running'
  );
  ok(
    await p.evaluate(() => {
      incTick();
      const dark = !!ACT().t0 && incNow.legs.slice(0, 4).every(l => l.res === true) && incNow.legs[4].res === null;
      ACT().dive = 'held';
      incTick();
      return dark && !!incNow.over && progress.incs[0].kind === 'final' && progress.incs[0].legs.every(l => l.res);
    }),
    'the stations settle when the room goes dark; holding SKATE-4 outside module C closes it'
  );
  // the incident log in the Case File and the career record, and a medal for each story incident handled cleanly
  ok(
    await p.evaluate(async () => {
      for (const w of [...windows.values()]) closeWindow(w);
      openApp('casefile');
      await new Promise(r => setTimeout(r, 300));
      const rows = [...document.querySelectorAll('.window[data-id="casefile"] .inc-log tr')].map(r => r.textContent);
      medalTick();
      return (
        rows.length === 3 &&
        /The switch-off · story/.test(rows[0]) &&
        /Blackout/.test(rows[2]) &&
        /Incident log/.test(careerHtml()) &&
        ['incblackout', 'incch03', 'incfinal'].every(id => progress.medals.includes(id))
      );
    }),
    'the Case File and career record list the incidents; each clean story incident earns its medal'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
