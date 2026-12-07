const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const dir = __dirname + '/out/ops';
  require('fs').mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const p = await (
    await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob, deviceScaleFactor: 1 })
  ).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.stack));
  p.on('console', m => {
    if (m.type() === 'error') errs.push(m.text());
  });
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    (localStorage.setItem('aegis-guide-hint', '1'), localStorage.setItem('aegis-induct', 'skip'));
  });
  await p.goto(url);
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(900);
  const o = {};
  const z = t => p.waitForTimeout(t);
  // incoming call
  await p.evaluate(() => incoming(callScript.find(c => c.id === 'c-sato')));
  await z(300);
  o.ring = await p.evaluate(() => [
    document.querySelector('#callUI')?.className,
    document.querySelector('#callUI .cu-who b')?.textContent
  ]);
  await p.screenshot({ path: dir + `/ring-${w}.png` });
  await p.evaluate(() => document.querySelector('[data-callact="answer"]').click());
  await z(2600);
  o.secure = await p.evaluate(() => document.querySelector('#callUI .cu-sec')?.textContent);
  await z(3000);
  o.lines = await p.evaluate(() => document.querySelectorAll('#callUI .cu-log p').length);
  await p.screenshot({ path: dir + `/talk-${w}.png` });
  await p.evaluate(() => document.querySelector('[data-callact="end"]').click());
  await z(1500);
  o.after = await p.evaluate(() => [!!document.querySelector('#callUI'), progress.calls[0] && progress.calls[0].st]);
  // missed call -> voicemail
  await p.evaluate(() => {
    incoming(callScript.find(c => c.id === 'c-478a'));
  });
  await z(200);
  await p.evaluate(() => missed());
  await z(200);
  o.vm = await p.evaluate(() => [progress.vm.length, progress.calls[0].st]);
  // outgoing
  await p.evaluate(() => {
    openApp('phone');
  });
  await z(200);
  await p.evaluate(() => document.querySelector('[data-ptab="keypad"]').click());
  await z(100);
  await p.evaluate(() => {
    for (const k of '4414') document.querySelector(`[data-dial="${k}"]`).click();
    document.querySelector('[data-dial="go"]').click();
  });
  await z(2800);
  o.out = await p.evaluate(() => [document.querySelector('#callUI .cu-who b')?.textContent, call && call.st]);
  await z(6000);
  await p.evaluate(() => {
    if (call) hangUp();
  });
  await z(1400);
  // printing
  await p.evaluate(() => {
    openFile('AU-066');
    document.querySelector('.window.active [data-print]').click();
    openFile('PR-105');
    document.querySelector('.window.active [data-print]').click();
    openFile('0x00');
  });
  await z(300);
  o.prints = await p.evaluate(() => progress.prints.map(x => x.n + ':' + x.css + ':' + x.st));
  await p.evaluate(() => openApp('printer'));
  await z(200);
  await p.screenshot({ path: dir + `/printer-${w}.png` });
  // lock with paper out -> infraction
  await p.evaluate(() => {
    document.querySelector('#lockscreen').style.display = 'grid';
  });
  await z(200);
  await p.evaluate(() => {
    document.querySelector('#lockscreen').style.display = 'none';
  });
  await z(1800);
  o.infr = await p.evaluate(() => [progress.infractions.length, progress.access.some(a => a.a === 'INFRACTION')]);
  // tidy up properly
  await p.evaluate(() => {
    for (const x of progress.prints) if (x.st === 'tray') paperAct(x.n, 'collect');
    const ts = progress.prints.find(x => x.css === 'ts'),
      s = progress.prints.find(x => x.css !== 'ts');
    paperAct(ts.n, 'shred');
    o1 = ts.st;
    paperAct(ts.n, 'bag');
    if (s) paperAct(s.n, 'shred');
    sealBag();
  });
  o.afterTidy = await p.evaluate(() => [printsOut(), progress.prints.map(x => x.st).join(',')]);
  await p.evaluate(() => {
    document.querySelector('#lockscreen').style.display = 'grid';
  });
  await z(200);
  await p.evaluate(() => {
    document.querySelector('#lockscreen').style.display = 'none';
  });
  await z(300);
  o.infr2 = await p.evaluate(() => progress.infractions.length);
  await p.evaluate(() => {
    progress.bags[0].burnAt = Date.now() - 1;
  });
  await z(1300);
  o.burned = await p.evaluate(() => progress.prints.map(x => x.st).join(','));
  // ops wall
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('map');
  });
  await z(1500);
  o.wall = await p.evaluate(() => [
    document.querySelectorAll('.ow-sat').length,
    document.querySelectorAll('.ow-link').length,
    document.querySelectorAll('.ow-side .ow-row').length
  ]);
  await p.evaluate(() => {
    raise(simAlarms[0]);
  });
  await z(1300);
  o.alarm = await p.evaluate(() => [!!document.querySelector('.pin.alarm'), !!document.querySelector('.ow-hud.alarm')]);
  await p.screenshot({ path: dir + `/wall-${w}.png` });
  await p.evaluate(() => document.querySelector('[data-mapmode="sites"]').click());
  await z(200);
  o.sites = await p.evaluate(() => !!document.querySelector('.map-layout'));
  o.ovf = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(JSON.stringify({ w, o, errs }, null, 0));
  await b.close();
})();
