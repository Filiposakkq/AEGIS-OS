const { chromium, devices } = require('playwright');
(async () => {
  const [url, dir] = [process.argv[2], process.argv[3] || __dirname + '/out/phone'];
  require('fs').mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const out = {};
  await p.addInitScript(() => {
    localStorage.setItem('aegis-guide-hint', '1');
    localStorage.setItem('aegis-induct', 'skip');
  });
  await p.goto(url);
  await p.waitForTimeout(2200);
  await p.fill('#enrolName', 'Novak');
  await p.tap('#authGo');
  await p.waitForTimeout(200);
  await p.tap('#authGo');
  await p.waitForTimeout(200);
  await p.screenshot({ path: dir + '/p-lock-card.png' });
  await p.tap('#authCard');
  await p.waitForTimeout(700);
  for (const k of '1234') await p.tap(`[data-key="${k}"]`);
  await p.waitForTimeout(500);
  await p.screenshot({ path: dir + '/p-lock-token.png' });
  const code = await p.evaluate(() => tokenCode());
  for (const k of code) await p.tap(`[data-key="${k}"]`);
  await p.waitForTimeout(600);
  await p.evaluate(() => document.getElementById('authScan').click());
  await p.waitForTimeout(1500);
  out.unlocked = await p.evaluate(() => document.getElementById('lockscreen').style.display);
  await p.screenshot({ path: dir + '/p-home.png' });
  await p.evaluate(() => openApp('archive'));
  await p.waitForTimeout(500);
  await p.screenshot({ path: dir + '/p-archive.png' });
  await p.evaluate(() => (document.querySelector('.window[data-id=archive] .body').scrollTop = 300));
  await p.waitForTimeout(300);
  out.scrolled = await p.evaluate(() => windows.get('archive').classList.contains('scrolled'));
  await p.screenshot({ path: dir + '/p-archive-scrolled.png' });
  await p.evaluate(() => openFile('AN-014'));
  await p.waitForTimeout(500);
  out.sheet = await p.evaluate(() => windows.get('file:AN-014').classList.contains('sheet'));
  await p.screenshot({ path: dir + '/p-sheet.png' });
  await p.evaluate(() => openApp('brief'));
  await p.waitForTimeout(500);
  out.tabbar = await p.evaluate(() => windows.get('brief').querySelectorAll('.tabbar button').length);
  await p.screenshot({ path: dir + '/p-brief.png' });
  await p.tap('.window[data-id=brief] .tabbar [data-btab=cables]');
  await p.waitForTimeout(300);
  out.tab2 = await p.evaluate(() => [briefTab, windows.get('brief').querySelector('.tabbar .on')?.dataset.btab]);
  await p.evaluate(() => openApp('security'));
  await p.waitForTimeout(400);
  await p.screenshot({ path: dir + '/p-security.png' });
  // swipe up from home bar
  const hb = await p.$('#homeBar');
  const bb = await hb.boundingBox();
  const swipe = async (x, y, dx, dy) => {
    await p.evaluate(
      ([x, y, dx, dy]) => {
        const el = document.elementFromPoint(x, y);
        const mk = (type, X, Y) => {
          const t = new Touch({ identifier: 1, target: el, clientX: X, clientY: Y });
          el.dispatchEvent(
            new TouchEvent(type, {
              bubbles: true,
              cancelable: true,
              touches: type === 'touchend' ? [] : [t],
              changedTouches: [t]
            })
          );
        };
        mk('touchstart', x, y);
        for (let i = 1; i <= 6; i++) mk('touchmove', x + (dx * i) / 6, y + (dy * i) / 6);
        mk('touchend', x + dx, y + dy);
      },
      [x, y, dx, dy]
    );
  };
  await swipe(195, bb.y + bb.height / 2, 0, -120);
  await p.waitForTimeout(400);
  out.switcher = await p.evaluate(() => [
    document.getElementById('switcher')?.classList.contains('open'),
    document.querySelectorAll('.sw-card').length
  ]);
  await p.screenshot({ path: dir + '/p-switcher.png' });
  await p.evaluate(() => document.querySelector('[data-swopen="archive"]').click());
  await p.waitForTimeout(300);
  out.fromSwitcher = await p.evaluate(() => active);
  // edge swipe back
  await swipe(8, 400, 200, 0);
  await p.waitForTimeout(500);
  out.back = await p.evaluate(() => [!!windows.get('archive'), active]);
  // pull down shade
  await swipe(195, 12, 0, 140);
  await p.waitForTimeout(400);
  out.shade = await p.evaluate(() => [
    document.getElementById('quick').classList.contains('open'),
    !!document.querySelector('.qs-notes')
  ]);
  await p.screenshot({ path: dir + '/p-shade.png' });
  await p.evaluate(() => hideMenus());
  // lock again -> face unlock
  await p.evaluate(() => {
    for (const w of [...windows.values()]) closeWindow(w);
    logNote('CABLE / IMMEDIATE / INDEPENDENT REVIEW', 'REFERENCE SESSION');
    document.getElementById('lockscreen').style.display = 'grid';
  });
  await p.waitForTimeout(2300);
  await p.screenshot({ path: dir + '/p-relock.png' });
  await p.tap('#bioScan');
  await p.waitForTimeout(1900);
  out.bio = await p.evaluate(() => document.getElementById('lockscreen').style.display);
  out.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  out.errs = errs;
  console.log(JSON.stringify(out));
  await b.close();
})();
