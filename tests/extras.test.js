const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const S = __dirname + '/out/look/';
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
  p.on('requestfailed', r => errs.push('FAILED ' + r.url().slice(-40)));
  await p.goto(url);
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(400);
  const out = {};
  const T = m =>
    p.evaluate(c => {
      const t = openApp('terminal');
      term(t, c);
      return t.querySelector('pre').textContent.trim().split('\n').slice(-6).join(' | ');
    }, m);
  // hints
  out.hints = await p.evaluate(() =>
    [aiAnswer('what next'), aiAnswer('what next'), aiAnswer('what next'), aiAnswer('what next')].map(s =>
      s.slice(0, 40)
    )
  );
  // compare
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('compare');
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: S + (mob ? 'm' : 'd') + '-compare.png' });
  await p.click('.cmp-stage', { position: { x: 5, y: 5 } });
  out.missFinds = await p.evaluate(() => progress.finds.length);
  const ids = await p.evaluate(() => comparePairs.map(c => c.id));
  for (const id of ids) {
    await p.click(`[data-xa="cmp-pair"][data-id="${id}"]`);
    const sp = await p.evaluate(id => comparePairs.find(c => c.id === id).spot, id);
    const box = await (await p.$('.cmp-stage')).boundingBox();
    await p.click('.cmp-stage', {
      position: { x: (box.width * (sp[0] + sp[2] / 2)) / 100, y: (box.height * (sp[1] + sp[3] / 2)) / 100 }
    });
  }
  out.finds = await p.evaluate(() => progress.finds.length);
  await p.click('[data-xa="cmp-mode"][data-id="slide"]');
  await p.fill('.cmp-range', '20');
  out.cut = await p.evaluate(() => document.querySelector('.cmp-stage').style.getPropertyValue('--cut'));
  await p.click('[data-xa="cmp-mode"][data-id="diff"]');
  await p.screenshot({ path: S + (mob ? 'm' : 'd') + '-compare-diff.png' });
  // board
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openFile('UA-013');
  });
  await p.click('.window.active [data-xa="pin"]');
  out.pinBtn = await p.evaluate(
    () => document.querySelector('.window.active .toolbar button:nth-child(2)').textContent
  );
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('board');
  });
  for (const id of [
    'EQ-101',
    'IMG-004',
    'FO-042',
    'RT-015',
    'AU-069',
    'AR-052',
    'EQ-401',
    'AR-065',
    'EQ-203',
    'SG-223',
    'BP-001'
  ]) {
    await p.fill('.board-add input', id);
    await p.press('.board-add input', 'Enter');
  }
  out.pins = await p.evaluate(() => progress.pins.length);
  for (const [a, c] of [
    ['UA-013', 'EQ-101'],
    ['EQ-101', 'IMG-004'],
    ['FO-042', 'IMG-004'],
    ['RT-015', 'IMG-004'],
    ['AU-069', 'AR-052'],
    ['AR-052', 'EQ-401'],
    ['AR-065', 'EQ-203'],
    ['EQ-203', 'SG-223'],
    ['BP-001', 'UA-013']
  ]) {
    await p.click(`.bcard[data-pin="${a}"]`, { position: { x: 20, y: 30 } });
    await p.click(`.bcard[data-pin="${c}"]`, { position: { x: 20, y: 30 } });
  }
  out.links = await p.evaluate(() => [
    progress.links.length,
    document.querySelectorAll('.board path.str').length,
    progress.theories
  ]);
  if (!mob) {
    const c = await (await p.$('.bcard[data-pin="BP-001"]')).boundingBox();
    await p.mouse.move(c.x + 20, c.y + 40);
    await p.mouse.down();
    await p.mouse.move(c.x + 120, c.y + 90, { steps: 5 });
    await p.mouse.up();
    out.dragged = await p.evaluate(() => progress.pins.find(p => p.id === 'BP-001'));
    out.selAfterDrag = await p.evaluate(() => boardSel);
  }
  await p.screenshot({ path: S + (mob ? 'm' : 'd') + '-board.png' });
  // unlink by tapping again
  await p.click('.bcard[data-pin="BP-001"]', { position: { x: 20, y: 30 } });
  await p.click('.bcard[data-pin="UA-013"]', { position: { x: 20, y: 30 } });
  out.unlinked = await p.evaluate(() => progress.links.length);
  await p.waitForTimeout(7000);
  out.msgs = await p.evaluate(() => progress.got.filter(x => x.startsWith('b-')));
  // morse
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('signals');
  });
  for (const k of ['.', '-', ' ', '-', '.', '-', ' ', '.'])
    await p.click(`.window.active [data-xa="m"][data-id="${k}"]`);
  out.morse = await p.evaluate(() => document.querySelector('.morse-text').textContent);
  await p.click('[data-xa="m-chart"]');
  // case file + terminal
  for (const c of ['audit', 'unlock 0x00']) await T(c);
  await p.evaluate(() => {
    for (const id of data.slice(0, 40).map(f => f.id)) openFile(id);
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('casefile');
  });
  out.rank = await p.evaluate(() => [
    progress.rank,
    score(),
    document.querySelector('.case-rank b').textContent,
    document.querySelectorAll('.memo:not(.locked)').length
  ]);
  await p.screenshot({ path: S + (mob ? 'm' : 'd') + '-case.png' });
  out.term = await T('progress');
  out.termPin = await T('pin AN-024');
  out.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  await p.reload();
  await p.waitForTimeout(800);
  out.persist = await p.evaluate(() => [
    progress.finds.length,
    progress.pins.length,
    progress.links.length,
    progress.theories.length,
    progress.rank,
    progress.seen.length
  ]);
  out.errs = errs;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
