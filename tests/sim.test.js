const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.addInitScript(
    () => (sessionStorage.setItem('aegis-auth', '1'), localStorage.setItem('aegis-induct', 'skip'))
  );
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error') errs.push(m.text());
  });
  await p.goto(url);
  await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    const i = document.querySelector('#loginPass');
    if (i) i.value = 'x';
    document.querySelector('#lockscreen').style.display = 'none';
  });
  await p.waitForTimeout(500);
  const out = {};
  out.widget = await p.evaluate(() => [
    !!document.querySelector('#simWidget'),
    document.querySelector('#simNext')?.textContent,
    document.querySelector('#phLive')?.textContent,
    document.querySelector('#simTicker')?.textContent.slice(0, 40)
  ]);
  out.seed = await p.evaluate(() => [sim.log.length, sim.chat.length]);
  // speed: force event/chat/alarm now
  await p.evaluate(() => {
    const t = simT();
    sim.t.event = t;
    sim.t.chat = t;
    sim.t.alarm = t;
  });
  await p.waitForTimeout(1300);
  out.after = await p.evaluate(() => [
    sim.log.length,
    sim.chat.length,
    sim.alarm && sim.alarm.id,
    document.body.dataset.alarm,
    notes.length
  ]);
  await p.evaluate(() => openApp('watch'));
  await p.waitForTimeout(1300);
  out.watch = await p.evaluate(() => {
    const w = windows.get('watch');
    return [
      w.querySelectorAll('.wf-pass').length,
      w.querySelectorAll('.wf-link').length,
      w.querySelector('[data-wf="alarm"]').textContent.slice(0, 40),
      w.querySelectorAll('.wf-msg').length,
      w.querySelectorAll('.wf-ev').length
    ];
  });
  await p.evaluate(() => document.querySelector('[data-sim="ack"]').click());
  await p.waitForTimeout(200);
  out.acked = await p.evaluate(() => [
    sim.alarm,
    document.body.dataset.alarm || '',
    windows.get('watch').querySelector('[data-wf="alarm"]').textContent.slice(0, 20),
    sim.log[0].text.slice(0, 40)
  ]);
  // stage story: unlock all
  await p.evaluate(() => {
    progress.open = ['0x00', '0x01', '0x02', '0x03'];
    save();
  });
  await p.waitForTimeout(1300);
  out.stage4 = await p.evaluate(() => [
    condition().join(' '),
    sim.t.alarm - simT() < 100,
    simLinks.map(l => linkVal(l)).join(' | ')
  ]);
  await p.evaluate(() => {
    sim.t.chat = simT();
  });
  await p.waitForTimeout(1200);
  out.chat4 = await p.evaluate(() => sim.chat[0].who + ': ' + sim.chat[0].text);
  await p.evaluate(() => {
    sim.alarm = null;
    sim.t.alarm = simT();
  });
  await p.waitForTimeout(1200);
  out.alarm4 = await p.evaluate(() => sim.alarm && sim.alarm.id);
  // satellite, network apps, terminal
  await p.evaluate(() => {
    openApp('satellite');
    openApp('network');
  });
  await p.waitForTimeout(1200);
  out.apps = await p.evaluate(() => [
    windows.get('satellite').querySelectorAll('[data-wf-pass]').length,
    windows.get('network').querySelectorAll('[data-wf-val]').length
  ]);
  await p.evaluate(() => openApp('terminal'));
  const ti = '.window.active input';
  await p.fill(ti, 'passes');
  await p.press(ti, 'Enter');
  out.term = await p.evaluate(() =>
    document
      .querySelector('.window.active .terminal, .window.active pre, .window.active .body')
      .innerText.includes('AEGIS-SAT 03')
  );
  // settings off / quiet
  await p.evaluate(() => {
    settings.live = 'off';
    saveSettings();
  });
  await p.waitForTimeout(1200);
  out.off = await p.evaluate(() => document.querySelector('#simNext').textContent);
  await p.evaluate(() => {
    settings.live = 'quiet';
    saveSettings();
    sim.alarm = null;
    sim.t.alarm = simT();
  });
  const nb = await p.evaluate(() => document.querySelectorAll('#alertfeed .mini-alert').length);
  await p.waitForTimeout(1200);
  out.quiet = await p.evaluate(
    nb => [!!sim.alarm, document.querySelectorAll('#alertfeed .mini-alert').length - nb],
    nb
  );
  out.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  out.errs = errs;
  console.log(JSON.stringify(out));
  await b.close();
})();
