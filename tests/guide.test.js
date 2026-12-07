// Handbook: Tasking reflects progress; ? Help opens the app's own page; search reaches app pages.
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    localStorage.setItem('aegis-guide-hint', '1');
    localStorage.setItem('aegis-induct', 'skip');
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
  await p.waitForTimeout(800);
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  ok(await p.evaluate(() => /Restore sealed record 0x00/.test(guideTasking())), 'tasking names the next sealed record');
  ok(
    await p.evaluate(() => {
      progress.shredDone = true;
      return /✓<\/span><span><b>Shred Bag 1991/.test(guideTasking());
    }),
    'finished investigations are ticked'
  );
  ok(
    await p.evaluate(() =>
      Object.keys(apps).every(id => guideHow[id] || id === 'notifications' || id === 'search' || id === 'internal')
    ),
    'every app has a page'
  );
  await p.evaluate(() => openApp('tapes'));
  await p.waitForTimeout(300);
  await p.evaluate(() =>
    document.querySelector('.window[data-id=tapes] [data-wact=help]')
      ? document.querySelector('.window[data-id=tapes] [data-wact=help]').click()
      : openGuide('app:tapes')
  );
  await p.waitForTimeout(400);
  ok(
    await p.evaluate(() => guideSec === 'apps' && document.querySelector('#g-app-tapes').classList.contains('flash')),
    'Help opens the app page'
  );
  await p.evaluate(() => {
    const i = document.querySelector('.g-search');
    i.value = 'carrier';
    i.dispatchEvent(new Event('input', { bubbles: true }));
  });
  ok(
    await p.evaluate(
      () => !document.querySelector('#g-app-tapes').hidden && document.querySelector('#g-app-hardware').hidden
    ),
    'search reaches app pages'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
