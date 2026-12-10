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
  await p.goto(url);
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(600);
  const out = {};
  // notifications
  await p.evaluate(() => {
    pushAlert('TEST', 'one');
    pushAlert('TEST', 'two');
  });
  out.badge = await p.evaluate(() => $('#bell').dataset.n);
  await p.evaluate(() => openApp('notifications'));
  out.notes = await p.evaluate(() => document.querySelectorAll('.note-item').length);
  // settings
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('settings');
  });
  await p.waitForTimeout(300);
  await p.click('[data-set="accent"][data-val="amber"]');
  await p.click('[data-set="wall"][data-val="dark"]');
  await p.click('[data-set="text"][data-val="112"]');
  out.settings = await p.evaluate(() => [
    getComputedStyle(document.documentElement).getPropertyValue('--acc'),
    document.querySelector('.wall').style.backgroundImage === 'none',
    JSON.parse(localStorage.getItem('aegis-os-settings-v1')).text
  ]);
  await p.screenshot({ path: S + (mob ? 'm' : 'd') + '-settings.png' });
  // progress code roundtrip
  await p.evaluate(() => {
    progress.finds.push('c-k17');
    save();
  });
  const code = await p.evaluate(() => progressCode());
  await p.evaluate(() => {
    localStorage.removeItem('aegis-os-progress-v1');
  });
  await p.fill('.code-in input', code);
  await p.press('.code-in input', 'Enter');
  await p.waitForTimeout(1500);
  out.imported = await p.evaluate(() => progress.finds);
  out.settingsKept = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--acc'));
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(500);
  // search
  await p.evaluate(() => runSearch('nightglass station'));
  out.search = await p.evaluate(() => [
    document.querySelectorAll('.window.active .related-records button').length,
    document.querySelector('.window.active h2').textContent
  ]);
  await p.screenshot({ path: S + (mob ? 'm' : 'd') + '-search.png' });
  await p.evaluate(() => runSearch('terminal'));
  out.searchApp = await p.evaluate(() => document.querySelectorAll('.window.active [data-open="terminal"]').length);
  // terminal history + tab
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('terminal');
  });
  const ti = '.window[data-id="terminal"] input';
  await p.fill(ti, 'whoami');
  await p.press(ti, 'Enter');
  await p.fill(ti, 'status');
  await p.press(ti, 'Enter');
  await p.press(ti, 'ArrowUp');
  await p.press(ti, 'ArrowUp');
  out.hist = await p.inputValue(ti);
  await p.fill(ti, 'aud');
  await p.press(ti, 'Tab');
  out.tab = await p.inputValue(ti);
  await p.fill(ti, 'open UA-01');
  await p.press(ti, 'Tab');
  out.tab2 = await p.inputValue(ti);
  if (!mob) {
    // snapping + shortcuts
    await p.evaluate(() => openApp('archive'));
    await p.waitForTimeout(500);
    const tb = await (await p.$('.window[data-id="archive"] .titlebar .title')).boundingBox();
    await p.mouse.move(tb.x + 120, tb.y + 10);
    await p.mouse.down();
    await p.mouse.move(300, tb.y + 10, { steps: 4 });
    await p.mouse.move(3, 300, { steps: 8 });
    out.hint = await p.evaluate(() => $('#snapHint').className);
    await p.mouse.up();
    await p.waitForTimeout(300);
    out.snapped = await p.evaluate(() => {
      const w = windows.get('archive');
      return [w.offsetLeft, w.offsetWidth, desk.clientWidth];
    });
    await p.keyboard.press('Alt+ArrowRight');
    await p.waitForTimeout(400);
    out.altRight = await p.evaluate(() => windows.get('archive').offsetLeft);
    await p.keyboard.press('Alt+q');
    out.altQ = await p.evaluate(() => windows.has('archive'));
    await p.keyboard.press('Alt+t');
    out.altT = await p.evaluate(() => active);
    await p.click('#desktop', { position: { x: 600, y: 600 } });
    await p.keyboard.press('/');
    out.slash = await p.evaluate(() => document.activeElement.id);
  }
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    openApp('settings');
  });
  await p.click('[data-set="motion"][data-val="calm"]');
  out.calm = await p.evaluate(() => document.body.classList.contains('calm'));
  // minimise hides every kind of window (the brief is a console window with its own grid layout), on both layouts
  await p.evaluate(() => openApp('brief'));
  await p.click('[data-id="brief"] [data-control="min"]');
  out.minHides = await p.evaluate(() => getComputedStyle(windows.get('brief')).display === 'none');
  // first visit shows a 'what this is' card; Got it folds it to one line that opens again
  await p.evaluate(() => openApp('vault'));
  out.introShown = (await p.locator('[data-id="vault"] .app-intro').count()) === 1;
  await p.click('[data-id="vault"] [data-intro-ok]');
  await p.evaluate(() => refreshApp('vault'));
  out.introGone = await p.evaluate(
    () => progress.intros.includes('vault') && !document.querySelector('[data-id="vault"] .app-intro').open
  );
  // jargon in a record is underlined and explains itself
  await p.evaluate(() => openFile('AU-066'));
  // scroll first: a scroll event closes the tip, so it must not happen after the tap
  await p.locator('[data-id="file:AU-066"] .term').first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.click('[data-id="file:AU-066"] .term');
  out.termTip = await p.evaluate(() => !!document.querySelector('.term-tip b')?.textContent);
  // places and names are explained too, but only as written: the surname Ward never marks the word "ward"
  out.termPlaces = await p.evaluate(() => {
    const w = document.createElement('div');
    w.innerHTML =
      '<details class="app-intro"><p>Reels from the North Annex, on channel 03. Go toward the ward. Ask Ward.</p></details>';
    markTerms(w);
    const t = [...w.querySelectorAll('.term')].map(e => e.dataset.term).join('|');
    return t === 'North Annex|channel 03|Ward';
  });
  // plain-language pass: station, radio and rank words explain themselves in induction steps too, and the
  // ordinary word "ups" is not taken for the UPS
  out.termPlain = await p.evaluate(() => {
    const w = document.createElement('div');
    w.innerHTML = '<p class="ind-why">Check the squawk. The UPS holds; ups and downs. You are DUTY COMMANDER.</p>';
    markTerms(w);
    return [...w.querySelectorAll('.term')].map(e => e.dataset.term).join('|') === 'squawk|UPS|DUTY COMMANDER';
  });
  // a redraw keeps an inner list where you scrolled it, and an unchanged app is not redrawn (no flicker)
  out.refreshKeep = await p.evaluate(() => {
    const w = openApp('people'),
      l = w.querySelector('.people-list');
    if (!l) return 'no list';
    l.style.maxHeight = '120px';
    l.style.overflow = 'auto';
    l.scrollTop = 80;
    const before = l.scrollTop;
    w._html = null;
    refreshApp('people');
    const l2 = w.querySelector('.people-list'),
      kept = l2 !== l && l2.scrollTop === before;
    refreshApp('people');
    const same = w.querySelector('.people-list') === l2;
    closeWindow(w);
    return before > 0 && kept && same;
  });
  // Stuck? gives one hint per tap; Settings can hide the button
  await p.evaluate(() => {
    document.querySelector('.term-tip')?.remove();
    openApp('doors');
  });
  await p.click('[data-id="doors"] [data-stuck]');
  out.hint1 = await p.evaluate(() => document.querySelectorAll('[data-id="doors"] .stuck p').length === 1);
  await p.evaluate(() => {
    settings.help = 'nohints';
    applySettings();
  });
  out.hintsOff = await p.evaluate(
    () => getComputedStyle(document.querySelector('[data-id="doors"] .stuck')).display === 'none'
  );
  // the first-hour list counts what you have done
  out.firstHour = await p.evaluate(() => firstHour().find(x => x.t === 'Open a record').done);
  out.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  out.errs = errs;
  console.log(JSON.stringify(out));
  await b.close();
})();
