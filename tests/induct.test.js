// Induction day: a new operator plays through every step; skipping issues every app at once.
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const b = await chromium.launch();
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  const start = async () => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob })).newPage();
    p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(() => {
      sessionStorage.setItem('aegis-auth', '1');
      localStorage.setItem('aegis-operator', 'Novak');
      localStorage.setItem('aegis-guide-hint', '1');
      speechSynthesis.speak = () => {};
    });
    await p.goto(url);
    await p.waitForTimeout(1200);
    await p.evaluate(() => {
      if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
      else {
        document.querySelector('#loginPass').value = 'x';
        document.querySelector('#unlockScreen').click();
      }
    });
    await p.waitForTimeout(1200);
    return p;
  };
  const step = p => p.evaluate(() => (IND.on ? inductCur().id : 'done'));
  const p = await start();
  ok(await p.evaluate(() => !!windows.get('induct') && IND.on && IND.i === 0), 'induction opens on first sign-in');
  await p.screenshot({ path: `tests/out/${mob ? 'm' : 'd'}-induct.png` });
  await p.evaluate(() => openApp('archive'));
  ok(await p.evaluate(() => !windows.get('archive')), 'apps not issued stay shut');
  await p.evaluate(() => {
    const f = document.querySelector('[data-nda]');
    f.n.value = 'Smith';
    f.requestSubmit();
  });
  ok(await p.evaluate(() => !IND.nda), 'wrong signature refused');
  await p.evaluate(() => {
    const f = document.querySelector('[data-nda]');
    f.n.value = 'novak';
    f.requestSubmit();
  });
  await p.waitForTimeout(300);
  ok((await step(p)) === 'call', 'NDA signed');
  await p.waitForFunction(() => call && call.c?.id === 'c-induct', null, { timeout: 15000 });
  await p.evaluate(() => {
    answer();
    hangUp();
  });
  await p.waitForTimeout(2600);
  ok((await step(p)) === 'handbook', 'call taken');
  await p.evaluate(() => openGuide('conduct'));
  await p.waitForTimeout(1300);
  ok((await step(p)) === 'brief', 'conduct read');
  await p.evaluate(() => {
    receiveCable(cables[0], Date.now(), true);
    progress.cables[0].read = true;
  });
  await p.waitForTimeout(1300);
  ok((await step(p)) === 'triage', 'cable read');
  await p.evaluate(() => triageRoute(triageBatch(progress.triage.seed)[progress.triage.done.length].desk));
  await p.waitForTimeout(1300);
  ok((await step(p)) === 'readin', 'cable routed');
  // the induction pill never sits on top of the button the step needs (phone: it floats over the window)
  ok(
    await p.evaluate(async () => {
      openApp('security');
      secTab = 'readins';
      refreshApp('security');
      document.querySelector('[data-brief="NIGHTGLASS"]').click();
      await new Promise(r => setTimeout(r, 300));
      const b = document.querySelector('[data-sec="toquiz"]'),
        body = b.closest('.body');
      body.scrollTop = body.scrollHeight; // a player scrolls to the end of the briefing
      const r = b.getBoundingClientRect(),
        pill = document.getElementById('inductPill');
      return !!pill && !pill.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }),
    'the induction pill leaves the step’s button clear'
  );
  await p.evaluate(() => {
    secBrief = { c: 'NIGHTGLASS' };
    finishBrief();
  });
  await p.waitForTimeout(1300);
  ok((await step(p)) === 'paper', 'read in');
  await p.evaluate(() => {
    printRecord('OP-010');
    const n = progress.prints[0].n;
    paperAct(n, 'collect');
    paperAct(n, 'shred');
  });
  await p.waitForTimeout(1300);
  ok((await step(p)) === 'lock', 'printed and shredded ' + (await step(p)));
  await p.evaluate(() => document.getElementById('lockTop').click());
  await p.waitForTimeout(1300);
  await p.evaluate(() => {
    document.querySelector('#loginPass').value = 'x';
    document.querySelector('#unlockScreen').click();
  });
  await p.waitForTimeout(1300);
  ok((await step(p)) === 'done', 'locked and unlocked');
  ok(
    await p.evaluate(() => !IND.on && !IND.skipped && !document.getElementById('inductStyle').textContent),
    'induction complete, everything issued'
  );
  await p.evaluate(() => openApp('archive'));
  ok(await p.evaluate(() => !!windows.get('archive')), 'archive opens after induction');
  ok(!p.errs.length, 'no page errors ' + p.errs.join('; '));
  // skip
  const q = await start();
  await q.evaluate(() => {
    document.querySelector('[data-ind="skip"]').click();
  });
  await q.evaluate(() => document.querySelector('[data-ind="skip"]').click());
  ok(await q.evaluate(() => !IND.on && IND.skipped), 'skip takes two presses');
  await q.evaluate(() => openApp('board'));
  ok(await q.evaluate(() => !!windows.get('board')), 'skipped: core apps open');
  await q.evaluate(() => openApp('tapes'));
  ok(
    await q.evaluate(() => !windows.get('tapes') && active === 'mission'),
    'apps not issued yet go to Mission Control'
  );
  ok(!q.errs.length, 'no page errors after skip ' + q.errs.join('; '));
  await b.close();
})();
