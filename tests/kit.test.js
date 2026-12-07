// Shred bag, safe dial, microfiche reader, STE crypto key.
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
  // shreds: sort the strips by tapping pairs
  await p.evaluate(() => openApp('shreds'));
  await p.waitForTimeout(300);
  const mixed = await p.evaluate(() => !progress.shredOrder.every((k, i) => k === i));
  await p.evaluate(() => {
    const tap = i => document.querySelector(`.window[data-id="shreds"] [data-shred="${i}"]`).click();
    for (let i = 0; i < SHRED_N; i++) {
      const j = progress.shredOrder.indexOf(i);
      if (j !== i) {
        tap(i);
        tap(j);
      }
    }
  });
  ok(
    mixed && (await p.evaluate(() => progress.shredDone && !!document.querySelector('.shreds.done'))),
    'shred page rebuilt'
  );
  // safe: a wrong number does not open it, the right three do
  await p.evaluate(() => {
    openApp('printer');
    printTab = 'safe';
    refreshApp('printer');
  });
  await p.waitForTimeout(300);
  const r0 = await p.evaluate(() => safeDial.rot);
  const box = await p.evaluate(() => {
    const r = document.querySelector('.dial').getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2];
  });
  await p.mouse.move(box[0] + box[2] * 0.8, box[1]);
  await p.mouse.down();
  await p.mouse.move(box[0], box[1] + box[2] * 0.8, { steps: 6 });
  await p.mouse.up();
  const dragged = await p.evaluate(r0 => Math.abs(safeDial.rot - r0) > 30, r0);
  await p.evaluate(() => {
    safeDial.rot = 0;
    safeDial.dir = 0;
    safeDial.stops = [];
    document.querySelector('[data-safe="open"]').click();
  });
  const shut = await p.evaluate(() => !progress.safe.open);
  await p.evaluate(() => {
    const step = (k, n) => {
      for (let i = 0; i < n; i++) document.querySelector(`[data-safe="${k}"]`).click();
    };
    step('l', 28); // up to 28
    step('r', 87); // reverse, down past 0 to 41
    step('l', 25); // reverse, up to 66
    document.querySelector('[data-safe="open"]').click();
  });
  ok((mob || dragged) && shut && (await p.evaluate(() => progress.safe.open)), 'safe dial');
  await p.evaluate(() => {
    printRecord('AR-061');
    paperAct(progress.prints[0].n, 'collect');
    paperAct(progress.prints[0].n, 'safe');
  });
  const openOut = await p.evaluate(() => printsOut() === 1);
  await p.evaluate(() => document.querySelector('[data-safe="close"]').click());
  ok(openOut && (await p.evaluate(() => printsOut() === 0 && !progress.safe.open)), 'safe keeps paper');
  // fiche: frame NA-0411 under the crosshair, in focus
  await p.evaluate(() => openApp('fiche'));
  await p.waitForTimeout(400);
  await p.evaluate(() => {
    const vp = document.querySelector('.fiche-vp'),
      r = vp.getBoundingClientRect();
    fiche.x = r.width / 2 - FW / 2;
    fiche.y = r.height / 2 - (3 * FH + FH / 2);
    ficheDraw();
    document.querySelector('[data-fiche="note"]').click();
  });
  const blurred = await p.evaluate(() => !progress.ficheFound);
  await p.evaluate(() => {
    const f = document.querySelector('[data-fiche="focus"]');
    f.value = FICHE_FOCUS;
    f.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('[data-fiche="note"]').click();
  });
  await p.waitForTimeout(200);
  ok(
    blurred &&
      (await p.evaluate(() => progress.ficheFound && document.querySelector('.fiche-at').textContent === 'NA-0411')),
    'microfiche'
  );
  // STE: no key, no secure call
  await p.evaluate(() => {
    steKey = false;
    incoming({ id: 't-ste', who: 'quill', lines: [['them', 'Quill.']], vm: 'x' });
    answer();
  });
  const nokey = await p.evaluate(() => call.st === 'nokey');
  await p.evaluate(() => document.querySelector('[data-callact="key"]').click());
  ok(nokey && (await p.evaluate(() => steKey && call.st === 'secure')), 'STE key');
  // handbook: new sections render, the dot column adds up, search finds a rule card
  const hb = await p.evaluate(() => {
    openGuide('conduct');
    const w = windows.get('guide'),
      cards = w.querySelectorAll('[data-sec="conduct"] .g-rule').length;
    openGuide('paper');
    for (const v of [16, 8, 2, 1]) w.querySelector(`[data-sec="paper"] [data-gdot="${v}"]`).click();
    const sum = w.querySelector('[data-sec="paper"] .g-dsum').textContent;
    const q = w.querySelector('.g-search');
    q.value = 'duress';
    q.dispatchEvent(new Event('input', { bubbles: true }));
    const hit = [...w.querySelectorAll('.g-rule')].filter(r => !r.hidden && r.offsetParent).length;
    return cards === guideConduct.length && sum === '27' && hit >= 1;
  });
  ok(hb, 'handbook sections');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
