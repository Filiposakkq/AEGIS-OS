// Opens every app once and checks that each renders something, with no errors.
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error') errs.push(m.text());
  });
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    (localStorage.setItem('aegis-guide-hint', '1'), localStorage.setItem('aegis-induct', 'skip'));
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
  await p.waitForTimeout(600);
  const empty = await p.evaluate(async () => {
    const out = [];
    for (const id of Object.keys(apps)) {
      for (const w of [...windows.values()]) closeWindow(w);
      openApp(id);
      await new Promise(r => setTimeout(r, 120));
      const w = windows.get(id);
      if (!w || w.querySelector('.body').textContent.trim().length < 10) out.push(id);
    }
    return out;
  });
  console.log(JSON.stringify({ apps: await p.evaluate(() => Object.keys(apps).length), empty, errs }));
  if (empty.length || errs.length) process.exitCode = 1;
  await b.close();
})();
