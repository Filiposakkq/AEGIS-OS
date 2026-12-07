// Era styling, UV lamp, printer tracking dots, the 4-11 page, palindrome PINs.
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
  // eras
  await p.evaluate(() => ['PR-121', 'INC-021', 'AU-069'].forEach(id => runFile(id)));
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(() => {
      const d = id => document.querySelector(`.window[data-id="file:${id}"] .doc`);
      return (
        d('PR-121').classList.contains('era-type') &&
        d('INC-021').classList.contains('era-scan') &&
        !/era-/.test(d('AU-069').className) &&
        /xxxx /.test(d('PR-121').textContent)
      );
    }),
    'eras and typo'
  );
  // UV lamp reveals the impression under the bar
  const uv = await p.evaluate(() => {
    const w = document.querySelector('.window[data-id="file:PR-121"]');
    w.querySelector('[data-uv]').click();
    const i = w.querySelector('.blackout i'),
      r = i.getBoundingClientRect();
    w.querySelector('.doc').dispatchEvent(
      new PointerEvent('pointermove', { bubbles: true, clientX: r.left + 20, clientY: r.top + 5 })
    );
    return {
      on: w.querySelector('.doc').classList.contains('uv'),
      x: i.style.getPropertyValue('--x'),
      txt: w.querySelector('.rec-wrap').textContent,
      col: getComputedStyle(i).color
    };
  });
  ok(uv.on && uv.x === '20px' && /L A N T E R N/.test(uv.txt) && uv.col !== 'rgba(0, 0, 0, 0)', 'UV lamp');
  // tracking dots decode to the print time and printer serial
  const cols = await p.evaluate(() => {
    printRecord('INC-021');
    const pr = progress.prints[0],
      d = new Date(pr.t);
    return { c: dotCols(pr), m: d.getUTCMinutes(), h: d.getUTCHours(), ghost: progress.prints.some(x => x.ghost) };
  });
  ok(
    cols.c.join() === [cols.m, cols.h, 28, 1, 31, 17, 2].join() && !cols.ghost,
    'tracking dots, no ghost before stage 2'
  );
  // from stage 2 the first print brings the page from 4-11
  await p.evaluate(() => {
    progress.open.push('0x00', '0x01');
    printRecord('INC-021');
    openApp('printer');
  });
  await p.waitForTimeout(400);
  const g = await p.evaluate(() => {
    const gp = progress.prints.find(x => x.ghost);
    return gp && gp.t - Date.now() > 600000 && dotCols(gp).slice(5).join() === '4,11';
  });
  await p.evaluate(() => document.querySelector('.window[data-id="printer"] [data-blue="PRN-????"]').click());
  await p.waitForTimeout(200);
  await p.evaluate(() => {
    const f = document.querySelector('.window[data-id="printer"] .ghost-form');
    f.querySelector('input').value = '04 11';
    f.requestSubmit();
  });
  await p.waitForTimeout(300);
  ok(
    g &&
      (await p.evaluate(
        () => progress.ghostSolved && !!document.querySelector('.window[data-id="printer"] .paper.blue .mic')
      )),
    'page from 4-11 decoded'
  );
  // palindrome PINs are refused at sign-in
  const pal = await p.evaluate(() => {
    authStep = 'pin';
    const i = document.querySelector('#loginPass');
    i.value = '1221';
    const a = authAdvance() === false && authStep === 'pin';
    i.value = '1234';
    authAdvance();
    const b = authStep === 'token';
    authStep = 'done';
    return a && b;
  });
  ok(pal, 'palindrome PIN refused');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
