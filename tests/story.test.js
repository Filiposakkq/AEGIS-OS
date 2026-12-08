const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3] || 1366, +process.argv[4] || 800];
  const mob = w < 700;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob });
  const p = await ctx.newPage();
  await p.addInitScript(
    () => (sessionStorage.setItem('aegis-auth', '1'), localStorage.setItem('aegis-induct', 'skip'))
  );
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error') errs.push(m.text());
  });
  p.on('requestfailed', r => errs.push('FAILED ' + r.url().slice(-50)));
  await p.goto(url);
  await p.waitForTimeout(2200);
  await p.evaluate(() => {
    const b = document.querySelector('#unlockScreen');
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      b.click();
    }
  });
  await p.waitForTimeout(400);
  const out = {};
  // every app opens
  out.apps = await p.evaluate(() =>
    Object.keys(apps).filter(id => {
      openApp(id);
      const w = windows.get(id);
      const ok = w && w.querySelector('.body').innerHTML.length > 50;
      return !ok;
    })
  );
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
  });
  // tech + map
  await p.evaluate(() => openApp('tech'));
  await p.click('.tech-cats button:nth-child(3)');
  out.tech = await p.evaluate(() => [
    document.querySelectorAll('.tech-grid .gallery-card').length,
    document.querySelector('.tech-cats .on').textContent
  ]);
  await p.click('.tech-grid .gallery-card');
  await p.waitForTimeout(200);
  out.techFile = await p.evaluate(() => [
    active,
    !!document.querySelector('.window.active .spec-table'),
    !!document.querySelector('.window.active .audio-attach')
  ]);
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('map');
    document.querySelector('[data-mapmode="sites"]').click();
  });
  await p.click('.pin[data-place="NG"]', { force: true });
  out.map = await p.evaluate(() => [
    document.querySelectorAll('.opsmap line').length,
    document.querySelector('.place-panel h3')?.textContent,
    document.querySelectorAll('.place-panel .related-records button').length,
    document.querySelector('.opsmap img').naturalWidth
  ]);
  if (!mob) await p.screenshot({ path: __dirname + '/out/map-desktop.png' });
  else await p.screenshot({ path: __dirname + '/out/map-mobile.png' });
  // puzzle chain
  const T = async c =>
    p.evaluate(c => {
      const t = openApp('terminal');
      term(t, c);
      return t.querySelector('pre').textContent.trim().split('\n').slice(-3).join(' | ');
    }, c);
  out.chain = [];
  // the acts (js/acts.js) are tested in world.test.js; here only the passphrase chain
  await p.evaluate(() => Object.assign(ACT().done, { watch: true, blackout: true, relay: true, inquiry: true }));
  for (const c of [
    'audit',
    'unlock 0x01 lantern',
    'unlock 0x00',
    'approve',
    'unlock 0x01 wrong',
    'unlock 0x01 NGS Lantern',
    'approve',
    'answer 2',
    'unlock 0x02 4.218 kHz',
    'approve',
    'answer 2',
    'unlock 0x03 wake',
    'unlock 0x03 awake',
    'approve',
    'answer 3',
    'status'
  ])
    out.chain.push(c + ' => ' + (await T(c)));
  await p.evaluate(() => openFile('0x03'));
  out.live = await p.evaluate(
    () => document.querySelector('.window.active .transcript')?.textContent.split('\n').length
  );
  // enhance on nightglass-rov-2
  await p.evaluate(() => openPhoto('nightglass-rov-2'));
  const en = await p.$('.window.active [data-action="enhance"]');
  if (en) {
    await en.click();
    out.enhance = await p.evaluate(() => document.querySelector('.window.active .enhance-out').textContent);
  } else out.enhance = 'no button';
  // signals listen
  out.ch03Locked = await p.evaluate(
    () => (openApp('signals'), !document.querySelector('.window.active [data-action="listen-ch03"]'))
  );
  await p.evaluate(() => (progress.briefed.push('NIGHTGLASS'), refreshApp('signals')));
  await p.click('.window.active [data-action="listen-ch03"]');
  await p.waitForTimeout(1500);
  out.lampSeen = await p.evaluate(
    () =>
      new Promise(r => {
        let seen = false;
        const iv = setInterval(() => {
          if (document.querySelector('.ch03-lamp.on')) seen = true;
        }, 20);
        setTimeout(() => {
          clearInterval(iv);
          r(seen);
        }, 2500);
      })
  );
  await p.waitForTimeout(9000); // story messages (wait <=8s for janus, more for others)
  out.inbox = await p.evaluate(() =>
    inbox()
      .filter(m => m.story)
      .map(m => m.key)
  );
  out.glitchClass = await p.evaluate(() => document.body.dataset.stage);
  // reload: progress survives
  await p.reload();
  await p.waitForTimeout(2200);
  out.afterReload = await p.evaluate(() => [
    stage(),
    inbox().filter(m => m.story).length,
    document.querySelector('#lockscreen .agency-badge').textContent
  ]);
  await p.evaluate(() => {
    const b = document.querySelector('#unlockScreen');
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      b.click();
    }
  });
  await p.waitForTimeout(400);
  out.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  // reset
  await p.evaluate(() => {
    const t = openApp('terminal');
    term(t, 'reset confirm');
  });
  await p.waitForTimeout(2500);
  out.afterReset = await p.evaluate(() => stage());
  // every record id mentioned in the data points to a real record
  out.badRefs = await p.evaluate(() => {
    const known = new Set([...data, ...sealed].map(r => r.id));
    const refs = [
      ...[...data, ...sealed].flatMap(r => (r.related || []).map(x => [r.id, x])),
      ...Object.entries(crossLinks).flatMap(([k, v]) => [[k, k], ...v.map(x => [k, x])]),
      ...[...briefItems, ...cables].flatMap(b => (b.recs || []).map(x => [b.id || b.head, x])),
      ...boardCases.flatMap(c => c.keys.filter(k => !k.includes(':')).map(x => [c.id, x]))
    ];
    return refs.filter(([, x]) => !known.has(x)).map(([a, x]) => a + '→' + x);
  });
  if (out.badRefs.length) console.log('FAIL broken record links: ' + out.badRefs.join(', '));
  out.errs = errs;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
