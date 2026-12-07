const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const dir = __dirname + '/out/wall';
  require('fs').mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const p = await (
    await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob, deviceScaleFactor: 1 })
  ).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.stack));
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
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(900);
  const o = {};
  o.a = await p.evaluate(async () => {
    const r = {};
    const z = t => new Promise(q => setTimeout(q, t));
    for (const id of ['UA-013', 'EQ-101', 'IMG-004', 'BP-001', 'AU-066']) openFile(id);
    for (const w of [...windows.values()]) closeWindow(w);
    await z(200);
    for (const id of ['UA-013', 'EQ-101', 'IMG-004', 'BP-001', 'AU-066']) pinRecord(id, true);
    pinItem('person:rhee', true);
    pinItem('place:VANTA-3', true);
    pinItem('photo:k17-compute-hall', true);
    openApp('board');
    await z(200);
    const w = windows.get('board');
    w.querySelector('[data-wall="note"]').click();
    await z(100);
    const ta = windows.get('board').querySelector('[data-wnote]');
    ta.value = 'Who signed the 04:41Z gap?';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    r.cards = windows.get('board').querySelectorAll('.bcard').length;
    const card = id => windows.get('board').querySelector(`.bcard[data-pin="${id}"]`);
    card('UA-013').click();
    await z(80);
    r.hints = windows.get('board').querySelectorAll('.bcard.hint').length;
    r.ghosts = windows.get('board').querySelectorAll('path.ghost').length;
    r.sug = [...windows.get('board').querySelectorAll('.wp-row.sug span')].map(s => s.textContent.slice(0, 40));
    card('EQ-101').click();
    await z(80);
    card('EQ-101').click();
    await z(50);
    card('IMG-004').click();
    await z(80);
    r.theories = [...progress.theories];
    r.paths = windows.get('board').querySelectorAll('path.str').length;
    windows.get('board').querySelector('[data-wstr]').click();
    await z(50);
    windows.get('board').querySelector('[data-wtag="contra"]').click();
    await z(50);
    r.tags = JSON.stringify(progress.tags);
    card('BP-001').click();
    await z(50);
    windows.get('board').querySelector('[data-wtie]')?.click();
    await z(50);
    r.tieLinks = progress.links.length;
    windows.get('board').querySelector('[data-wtabk="leads"]').click();
    await z(50);
    r.leads = windows.get('board').querySelectorAll('.lead').length;
    windows.get('board').querySelector('[data-wtabk="add"]').click();
    await z(50);
    const sel = windows.get('board').querySelector('[data-wadd="person"]');
    sel.value = 'person:voss';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    await z(50);
    r.afterAdd = progress.pins.length;
    r.timeline = windows.get('board').querySelectorAll('.tl-item').length;
    r.note = progress.wnotes['note:1'];
    return r;
  });
  await p.screenshot({ path: dir + `/board-${w}.png` });
  o.b = await p.evaluate(async () => {
    const z = t => new Promise(q => setTimeout(q, t));
    openApp('casefile');
    await z(150);
    return windows.get('casefile').querySelector('.case-sofar')?.innerText.slice(0, 160);
  });
  if (!mob) {
    await p.evaluate(() => {
      windows.get('casefile') && closeWindow(windows.get('casefile'));
    });
    await p.waitForTimeout(250);
    const c = await p.$('.bcard[data-pin="AU-066"]');
    const bb = await c.boundingBox();
    await p.mouse.move(bb.x + bb.width / 2, bb.y + 30);
    await p.mouse.down();
    await p.mouse.move(bb.x + bb.width / 2 - 200, bb.y + 60, { steps: 6 });
    await p.mouse.up();
    o.drag = await p.evaluate(() => progress.pins.find(x => x.id === 'AU-066'));
  }
  o.ovf = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(JSON.stringify({ w, o, errs }, null, 1));
  await b.close();
})();
