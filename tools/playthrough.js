// QA playthrough (Batch G2): a fresh save through every station qualification, screenshots at each step.
// Usage: node tools/playthrough.js file://$PWD/index.html 390 844 <screenshot folder>
const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h, dir] = process.argv;
  const mob = +w < 700,
    pre = dir + '/' + (mob ? 'm' : 'd') + '-';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, isMobile: mob, hasTouch: mob });
  const errs = [],
    log = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  await p.addInitScript(() => sessionStorage.setItem('aegis-auth', '1'));
  await p.goto(url);
  await p.waitForTimeout(2000);
  let n = 0;
  const shot = async name => {
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${pre}${String(++n).padStart(2, '0')}-${name}.png` });
  };
  const note = async name =>
    log.push([
      name,
      await p.evaluate(() => ({
        next: taskList()
          .now.filter(Boolean)
          .slice(0, 3)
          .map(t => t.t),
        alerts: document.querySelectorAll('.toast, .alert-pop').length
      }))
    ]);
  await shot('fresh');
  // induction: skip it the way a player can (the Skip button), else mark it done
  await p.evaluate(() => {
    document.querySelector('#lockscreen') && (document.querySelector('#lockscreen').style.display = 'none');
    const s = [...document.querySelectorAll('button')].find(b => /^skip/i.test(b.textContent.trim()));
    if (s) s.click();
    else if (typeof IND !== 'undefined') IND.on = false;
  });
  await shot('after-induct');
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('mission');
  });
  await shot('mission');
  await note('start');
  for (const k of ['air', 'site', 'out', 'cmd', 'kes']) {
    const app = await p.evaluate(k => {
      for (const w of [...windows.values()]) closeWindow(w);
      progress.rank = Math.max(progress.rank, QUALS[k].rank);
      if (k === 'kes') progress.briefed.push('NIGHTGLASS', 'KESTREL');
      openApp(QUALS[k].app);
      return QUALS[k].app;
    }, k);
    await shot(k + '-gate');
    await note(k + '-gate');
    const sel = s => `.window[data-id="${app}"] ${s}`;
    if (await p.$(sel('[data-qsim]'))) {
      await p.click(sel('[data-qsim]'));
      await shot(k + '-sim');
      await p.evaluate(k => {
        for (let i = 0; i < 5; i++) qualScore(k, true);
      }, k);
    } else log.push([k, 'NO SIM BUTTON']);
    await p.waitForTimeout(300);
    await shot(k + '-readin');
    const qs = await p.evaluate(k => QUALS[k].q.map(q => q.ok), k);
    for (const [i, x] of qs.entries()) await p.click(sel(`[data-qans="${k}:${i}:${x}"]`));
    await p.click(sel('[data-qsign]'));
    await p.waitForTimeout(300);
    if (await p.$(sel('[data-qride]'))) {
      await p.click(sel('[data-qride]'));
      await shot(k + '-ride');
      await p.evaluate(k => {
        for (let i = 0; i < 5; i++) qualScore(k, true);
      }, k);
    } else log.push([k, 'NO RIDE BUTTON']);
    await p.waitForTimeout(3000);
    await shot(k + '-live');
    await note(k + '-live');
    log.push([k, await p.evaluate(k => qualMode(k), k)]);
  }
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('mission');
  });
  await shot('mission-end');
  await note('end');
  console.log(JSON.stringify({ errs: [...new Set(errs)], log }, null, 1));
  await b.close();
})();
