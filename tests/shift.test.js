// Spot checks, cable triage, time sync, type lab, polygraph trail question, night shift after hours.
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
  await p.waitForTimeout(800);
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  // spot check: clean desk passes, a page in the tray fails
  await p.evaluate(() => {
    spotCheck();
    spot.end = Date.now();
  });
  const shown = await p.evaluate(() => !!document.querySelector('#spotCheck'));
  await p.waitForTimeout(1300);
  const passed = await p.evaluate(() => progress.spot.pass === 1 && !document.querySelector('#spotCheck'));
  const n = await p.evaluate(() => {
    printRecord('AR-061');
    spotCheck();
    spot.end = Date.now();
    return progress.infractions.length;
  });
  await p.waitForTimeout(1300);
  ok(
    shown && passed && (await p.evaluate(n => progress.infractions.length === n + 1 && progress.spot.fail === 1, n)),
    'spot checks'
  );
  // triage: route a whole batch correctly
  await p.evaluate(() => {
    briefTab = 'triage';
    openApp('brief');
    for (const c of triageBatch(progress.triage.seed))
      document.querySelector(`.window[data-id="brief"] [data-triage="${c.desk}"]`).click();
  });
  const tri = await p.evaluate(
    () => progress.triage.best === TRIAGE_N && !!document.querySelector('[data-triage="next"]')
  );
  await p.evaluate(() => document.querySelector('[data-triage="next"]').click());
  ok(tri && (await p.evaluate(() => progress.triage.seed === 2 && !progress.triage.done.length)), 'cable triage');
  // time sync: a drifted peer slews to zero, the ghost refuses
  await p.evaluate(() => openApp('sync'));
  await p.waitForTimeout(300);
  const drift = await p.evaluate(() => syncOff(syncPeers[3]) > SYNC_TOL);
  await p.evaluate(() => {
    document.querySelector('[data-sync="kestrel-gps"]').click();
    document.querySelector('[data-sync="ghost"]').click();
  });
  ok(drift && (await p.evaluate(() => syncOff(syncPeers[3]) < 5 && progress.syncGhost)), 'time sync');
  // type lab: a wrong machine does not match, the right one does
  await p.evaluate(() => openApp('typelab'));
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-typed="INC-034:olympia"]').click());
  const wrong = await p.evaluate(() => !progress.typed['INC-034']);
  await p.evaluate(() => document.querySelector('[data-typed="INC-034:sl4"]').click());
  ok(
    wrong &&
      (await p.evaluate(() => progress.typed['INC-034'] === 'sl4' && !!document.querySelector('.type-paper .q-a'))),
    'type lab'
  );
  // polygraph always asks about the audit trail
  ok(
    await p.evaluate(() => {
      polyStart();
      return poly.qs.some(q => q.id === 'p-trail') && /did you open/.test(polyQs.find(q => q.id === 'p-trail').q);
    }),
    'polygraph trail question'
  );
  // night: offices go to voicemail
  ok(
    await p.evaluate(() => {
      nightShift = () => true;
      return callBack.quill(0)[0] === afterHours.quill;
    }),
    'after hours'
  );
  await p.screenshot({ path: `tests/out/shift-${mob ? 'm' : 'd'}.png` });
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
