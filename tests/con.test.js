const { chromium } = require('playwright');
(async () => {
  const [url, w, h, dir] = [
    process.argv[2],
    +process.argv[3],
    +process.argv[4],
    process.argv[5] || __dirname + '/out/con'
  ];
  require('fs').mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h } });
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
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    document.querySelector('#loginPass').value = 'x';
    document.querySelector('#unlockScreen').click();
  });
  await p.waitForTimeout(900);
  const o = {};
  o.tabs = await p.evaluate(async () => {
    const r = {};
    openFile('AU-066');
    openFile('AN-014');
    openFile('PR-105');
    await new Promise(z => setTimeout(z, 300));
    r.visible = [...windows.values()]
      .filter(x => x.dataset.id.startsWith('file:') && getComputedStyle(x).display !== 'none')
      .map(x => x.dataset.id);
    r.tabs = [...document.querySelectorAll('.window[data-id="file:PR-105"] .wtab')].map(t => t.dataset.wtab);
    r.task = [...document.querySelectorAll('#running [data-task]')].map(b => b.dataset.task);
    document.querySelector('.window[data-id="file:PR-105"] [data-wtab="file:AU-066"]').click();
    await new Promise(z => setTimeout(z, 100));
    r.afterClick = [...windows.values()]
      .filter(x => x.dataset.id.startsWith('file:') && getComputedStyle(x).display !== 'none')
      .map(x => x.dataset.id);
    document.querySelector('.window[data-id="file:AU-066"] [data-wtabx="file:AU-066"]').click();
    await new Promise(z => setTimeout(z, 250));
    r.afterClose = [...windows.values()]
      .filter(x => x.dataset.id.startsWith('file:') && getComputedStyle(x).display !== 'none')
      .map(x => x.dataset.id);
    r.count = windows.size;
    document.querySelector('.window:not(.tab-off) [data-wtabpop]')?.click();
    await new Promise(z => setTimeout(z, 100));
    r.afterPop = [...windows.values()]
      .filter(x => x.dataset.id.startsWith('file:') && getComputedStyle(x).display !== 'none')
      .map(x => x.dataset.id);
    return r;
  });
  await p.screenshot({ path: dir + '/rec-' + w + '.png' });
  o.apps = await p.evaluate(async () => {
    for (const w of [...windows.values()]) closeWindow(w);
    await new Promise(z => setTimeout(z, 250));
    const r = {};
    for (const id of [
      'security',
      'archive',
      'people',
      'brief',
      'casefile',
      'mission',
      'settings',
      'vault',
      'guide',
      'explorer',
      'accesslog',
      'watch',
      'board'
    ]) {
      openApp(id);
      await new Promise(z => setTimeout(z, 120));
      const w = windows.get(id);
      r[id] = {
        side: !!w.querySelector(':scope>.w-side'),
        secs: w.querySelectorAll('.ws-sec').length,
        crumb: w.querySelector('.wt-crumb')?.textContent,
        status: w.querySelector('.ws-text')?.textContent?.slice(0, 60),
        bodyH: w.querySelector('.body').clientHeight
      };
    }
    return r;
  });
  for (const id of ['security', 'archive', 'casefile', 'people']) {
    await p.evaluate(id => {
      const w = windows.get(id);
      focus(w);
      w.classList.add('max');
    }, id);
    await p.waitForTimeout(150);
    await p.screenshot({ path: dir + '/' + id + '-' + w + '.png' });
    await p.evaluate(id => windows.get(id).classList.remove('max'), id);
  }
  o.flow = await p.evaluate(async () => {
    const r = {};
    const w = windows.get('security');
    focus(w);
    w.querySelector('[data-sectab="reqs"]').click();
    await new Promise(z => setTimeout(z, 100));
    r.secOn = windows.get('security').querySelector('.ws-sec.on')?.textContent;
    r.crumb = windows.get('security').querySelector('.wt-sec').textContent;
    const a = windows.get('archive');
    a.querySelectorAll('[data-wfolder]')[2].click();
    r.arch = a.querySelector('#archiveCount').textContent;
    a.querySelector('[data-wact="refresh"]').click();
    await new Promise(z => setTimeout(z, 100));
    r.archAfter = windows.get('archive').querySelector('#archiveQuery') ? 'ok' : 'missing';
    return r;
  });
  const ovf = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(JSON.stringify({ w, o, ovf, errs }, null, 1));
  await b.close();
})();
