// Idle lock, privacy shield, copy logging and screen-capture infraction.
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
  await p.waitForTimeout(700);
  const bootLines = await p.evaluate(() => document.querySelectorAll('#orionBoot .boot-log div').length);
  await p.waitForTimeout(500);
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
  // idle: warning near the limit, lock at it
  await p.evaluate(() => (idleAt = Date.now() - (IDLE_LOCK - 10) * 1000));
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => /locks in \d+ s/.test(document.querySelector('#idleWarn')?.textContent)), 'idle warning');
  await p.evaluate(() => (idleAt = Date.now() - IDLE_LOCK * 1000));
  await p.waitForTimeout(1200);
  ok(
    await p.evaluate(() => isLocked() && progress.access[0].a === 'LOCK' && !document.querySelector('#idleWarn')),
    'idle lock'
  );
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(500);
  // shield
  await p.evaluate(() => {
    dispatchEvent(new Event('blur'));
    awayAt = Date.now() - 120000;
  });
  const sh = await p.evaluate(() => document.body.classList.contains('shielded'));
  await p.evaluate(() => dispatchEvent(new Event('focus')));
  ok(
    sh && (await p.evaluate(() => !document.body.classList.contains('shielded') && progress.access[0].a === 'AWAY')),
    'privacy shield'
  );
  // copy from a record
  await p.evaluate(() => runFile('AU-069'));
  await p.waitForTimeout(600);
  const clip = await p.evaluate(() => {
    const w = document.querySelector('.window[data-id="file:AU-069"]'),
      el = w.querySelector('p') || w.querySelector('.content');
    getSelection().selectAllChildren(el);
    const dt = new DataTransfer();
    el.dispatchEvent(new ClipboardEvent('copy', { clipboardData: dt, bubbles: true }));
    return {
      text: dt.getData('text/plain'),
      banner: marking(findFile('AU-069')).banner,
      log: progress.access[0].a + ' ' + progress.access[0].o
    };
  });
  ok(clip.log === 'COPY AU-069' && clip.text.startsWith(clip.banner), 'copy logged with banner');
  // print screen
  const n = await p.evaluate(() => progress.infractions.length);
  await p.keyboard.press('PrintScreen');
  await p.waitForTimeout(200);
  ok((await p.evaluate(() => progress.infractions.length)) === n + 1, 'screen capture infraction');
  await p.waitForTimeout(9000);
  ok(await p.evaluate(() => call?.who === 'quill' && !callScript.some(c => c.on === 'infraction:1')), 'Quill calls');
  ok(bootLines >= 3, 'boot log');
  ok(await p.evaluate(() => !!document.querySelector('.window[data-id="file:AU-069"] > .wm')), 'record watermark');
  // duress: PIN backwards unlocks, blacks out records, Quill calls; unanswered means a remote lock
  await p.evaluate(() => {
    if (call) decline();
    sessionStorage.setItem('aegis-pin', hash('pin1234'));
    document.querySelector('#lockTop').click();
  });
  await p.waitForTimeout(2500); // let the declined call close (real timer)
  await p.clock.install();
  await p.evaluate(() => {
    if (isPhone()) for (const k of '4321') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = '4321';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.clock.runFor(1000);
  const dz = await p.evaluate(() => !isLocked() && document.body.classList.contains('duress'));
  await p.clock.runFor(41000);
  const rang = await p.evaluate(() => call?.who === 'quill' && call.c.id.startsWith('c-duress'));
  await p.clock.runFor(28000);
  ok(
    dz &&
      rang &&
      (await p.evaluate(
        () => isLocked() && !document.body.classList.contains('duress') && progress.access[0].a === 'DURESS'
      )),
    'duress code'
  );
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.clock.runFor(1000);
  // device control
  await p.evaluate(() => deviceEvent());
  ok(await p.evaluate(() => progress.access[0].a === 'DEVICE'), 'blocked device logged');
  // shut down ends the session
  await p.evaluate(() => powerDown('shutdown'));
  await p.waitForTimeout(2600);
  ok(
    await p.evaluate(
      () =>
        !!document.querySelector('#powerOn') &&
        !sessionStorage.getItem('aegis-auth') &&
        /safe to switch off/.test(document.querySelector('#powerScreen').textContent) &&
        progress.access.some(x => x.a === 'SHUTDOWN')
    ),
    'shut down'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
