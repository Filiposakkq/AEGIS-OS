// Old saves (Batch G5): saves made on the builds before Batch C and before Batch F (tests/saves) load into this
// build with every station still issued, every tab opening, the linked incidents working and a save round-trip.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [, , url, w, h] = process.argv;
  const mob = +w < 700;
  const b = await chromium.launch();
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  for (const name of ['pre-c', 'pre-f']) {
    const ls = fs.readFileSync(`${__dirname}/saves/${name}.json`, 'utf8');
    const ctx = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: mob, hasTouch: mob });
    let p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await ctx.addInitScript(() => sessionStorage.setItem('aegis-auth', '1'));
    // seed from another file:// page (same storage, no game running), never from an init script, which can run
    // before storage is readable and seed twice
    await p.goto(`file://${__dirname}/saves/${name}.json`);
    await p.evaluate(ls => {
      for (const [k, v] of Object.entries(JSON.parse(ls))) localStorage.setItem(k, v);
    }, ls);
    await p.goto(url);
    await p.waitForTimeout(2000);
    const r = await p.evaluate(async () => {
      document.querySelector('#lockscreen').style.display = 'none';
      const out = { live: true, tabs: 0 };
      for (const [k, app] of [
        ['air', 'radar'],
        ['site', 'site'],
        ['out', 'out'],
        ['cmd', 'cmd'],
        ['kes', 'kes']
      ]) {
        out.live &&= qualMode(k) === 'live';
        for (const w of [...windows.values()]) closeWindow(w);
        openApp(app);
        await new Promise(r => setTimeout(r, 150));
        const sel = '.tabbar button, .apptabs button, .ws-list button';
        for (const t of [...windows.get(app).querySelectorAll(sel)].map(b => b.textContent)) {
          [...windows.get(app).querySelectorAll(sel)].find(b => b.textContent === t)?.click();
          out.tabs++;
          await new Promise(r => setTimeout(r, 80));
        }
      }
      stormStart(60000, false);
      out.storm = incNow?.legs.map(l => l.app).join();
      for (const l of incNow.legs) l.res = true;
      incTick();
      medalTick();
      out.medal = progress.medals.includes('incstorm');
      save();
      return out;
    });
    // come back later: closing the page writes storage out, as closing the tab does
    await p.close({ runBeforeUnload: true });
    p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(url);
    await p.waitForTimeout(1500);
    const kept = await p.evaluate(() => qualMode('kes') === 'live' && progress.incs?.length === 1);
    ok(r.live && r.tabs >= 20, `${name}: every station still issued, ${r.tabs} tabs open`);
    ok(r.storm === 'out,kes,site' && r.medal, `${name}: a storm links the stations and earns its medal`);
    ok(kept, `${name}: saved and reloaded`);
    ok(!errs.length, `${name}: no page errors ${errs.join('; ')}`);
    await ctx.close();
  }
  await b.close();
})();
