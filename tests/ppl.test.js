const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h, out = __dirname + '/out'] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.addInitScript(
    () => (sessionStorage.setItem('aegis-auth', '1'), localStorage.setItem('aegis-induct', 'skip'))
  );
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url);
  await p.waitForTimeout(1200);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(2000);
  await p.evaluate(() => (document.querySelector('#lockscreen').style.display = 'none'));
  const o = {};
  await p.evaluate(() => {
    openFile('PR-105');
    openFile('FO-033');
  });
  await p.waitForTimeout(300);
  await p.evaluate(() => openApp('accesslog'));
  await p.waitForTimeout(500);
  o.log = await p.evaluate(() => {
    const w = windows.get('accesslog');
    return [
      w.querySelectorAll('tbody tr').length,
      w.querySelectorAll('tr.mine').length,
      w.querySelectorAll('tr.flag').length
    ];
  });
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-log.png' });
  await p.evaluate(() => {
    progress.open = ['0x00', '0x01', '0x02'];
    save();
    openFile('IMG-003');
  });
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    auditFilter = 'flag';
    refreshApp('accesslog');
  });
  o.flags = await p.evaluate(() => [
    windows.get('accesslog').querySelectorAll('tbody tr').length,
    [...windows.get('accesslog').querySelectorAll('tbody tr')]
      .slice(0, 3)
      .map(r => r.innerText.replace(/\s+/g, ' ').slice(0, 90))
  ]);
  await p.evaluate(() => {
    for (const k of [...windows.keys()]) closeWindow(windows.get(k));
  });
  await p.waitForTimeout(300);
  await p.evaluate(() => openPerson('voss'));
  await p.waitForTimeout(500);
  o.dossier = await p.evaluate(() => {
    const w = windows.get('people');
    return [
      w.querySelector('.dossier h2')?.textContent,
      w.querySelectorAll('.related-records button').length,
      w.querySelectorAll('.people-list button').length
    ];
  });
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-people.png' });
  // the personnel file's other tabs: what you have on them, your notes and a report to Security
  await p.evaluate(() => document.querySelector('[data-dostab="record"]').click());
  await p.waitForTimeout(200);
  o.record = await p.evaluate(() => windows.get('people').querySelectorAll('.people-view h3').length >= 3);
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-people-record.png' });
  await p.evaluate(() => document.querySelector('[data-dostab="notes"]').click());
  await p.waitForTimeout(200);
  await p.fill('.dos-notes', 'Badge used at 4-11 twice.');
  await p.evaluate(() => document.querySelector('[data-pflag="voss"]').click());
  await p.waitForTimeout(200);
  o.notes = await p.evaluate(() => [
    progress.pnotes.voss === 'Badge used at 4-11 twice.',
    !!progress.pflags.voss,
    progress.access.some(e => e.a === 'REPORT'),
    !!document.querySelector('.dos-flag')
  ]);
  await p.evaluate(() => (dosTab = 'file'));
  await p.evaluate(() => document.querySelector('[data-pview="org"]').click());
  await p.waitForTimeout(300);
  o.org = await p.evaluate(() => document.querySelectorAll('.org-node').length);
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-org.png' });
  await p.evaluate(() => openFile('PR-105'));
  await p.waitForTimeout(300);
  o.ctxPeople = await p.evaluate(() => windows.get('file:PR-105').querySelectorAll('[data-person]').length);
  await p.evaluate(() => {
    progress.open = ['0x00', '0x01', '0x02', '0x03'];
    save();
    peopleView = 'list';
    refreshApp('people');
  });
  o.op478 = await p.evaluate(() => !!windows.get('people').querySelector('[data-person="op478"]'));
  await p.evaluate(() => openApp('terminal'));
  await p.waitForTimeout(300);
  const ti = '.window[data-id="terminal"] input';
  await p.fill(ti, 'log');
  await p.press(ti, 'Enter');
  await p.fill(ti, 'who rusk');
  await p.press(ti, 'Enter');
  o.term = await p.evaluate(() => [
    personSel,
    document.querySelector('.window[data-id="terminal"] .body').innerText.includes('OPEN')
  ]);
  o.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  o.errs = errs;
  console.log(JSON.stringify(o));
  await b.close();
})();
