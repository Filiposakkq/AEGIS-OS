// Air Watch and the Evidence Board's Case tab: tracks, right and wrong calls, radio talk, the alert pair, flight strips,
// consequences, evidence cards.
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
  await p.waitForTimeout(1800);
  await p.evaluate(() => (document.querySelector('#lockscreen').style.display = 'none'));
  const o = {};
  // not issued below ANALYST
  await p.evaluate(() => openApp('radar'));
  await p.waitForTimeout(300);
  o.locked = await p.evaluate(() => !!document.querySelector('.rd-closed') && !progress.radar.on);
  await p.evaluate(() => {
    closeWindow(windows.get('radar'));
    progress.rank = 1;
    Q('air').done = true;
    openApp('radar');
  });
  await p.waitForTimeout(1500);
  o.watch = await p.evaluate(() => [
    progress.radar.on,
    rdLive().length >= 4,
    !!document.querySelector('.rd-scope .rd-tk')
  ]);
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-radar.png' });
  // decide through the UI: pick a track, identify it, press an action
  const decide = (kind, cls, act, prep) =>
    p.evaluate(
      ([kind, cls, act, prep]) => {
        const t = rdSpawn(kind);
        if (prep === 'radio') (rdRadio(t), rdTalk(t, 0));
        rdSel = t.id;
        refreshApp('radar');
        const w = windows.get('radar');
        w.querySelector('[data-rcls]').value = cls;
        w.querySelector(`[data-ract="${act}"]`).click();
        return t.res && t.res.ok;
      },
      [kind, cls, act, prep]
    );
  o.civil = await decide('civil', 'airliner', 'log');
  // a right intercept launches the alert pair; it counts once the pair catches the drone
  o.launch = (await decide('drone', 'drone', 'intercept')) === undefined;
  o.drone = await p.evaluate(() => {
    const pr = rdPair(),
      tg = rdTracks.find(x => x.id === pr.target);
    Object.assign(pr, { x: tg.x + 1, y: tg.y });
    rdTick();
    return tg.res?.ok && pr.gone;
  });
  o.spoof = await p.evaluate(() => {
    const t = rdSpawn('spoof');
    rdRadio(t);
    rdTalk(t, 0);
    return t.lied && t.talk.some(([w]) => w === 'note');
  });
  // track numbers carry on after a reload (kept in the save)
  o.seq = await p.evaluate(() => rdSpawn('civil').id === 'TK' + (4100 + progress.radar.seq - 1));
  // the alert pair takes off towards its target, and a tap on the target itself steers it
  o.steer = await p.evaluate(() => {
    const t = Object.assign(rdSpawn('drone'), { x: 20, y: 80 });
    rdLaunch(t);
    refreshApp('radar');
    const pr = rdPair(),
      aimed = Math.abs(pr.hdg - rdBearing(RADAR_MAP.base, t)) < 1;
    pr.want = 0;
    const el = windows.get('radar').querySelector(`.rd-scope [data-rtk="${t.id}"]`),
      r = el.getBoundingClientRect();
    el.dispatchEvent(
      new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })
    );
    const ok = aimed && pr.want !== 0;
    pr.gone = true;
    t.gone = true;
    return ok;
  });
  // strips: a new track sits in Pending; the arrow moves it to Watching
  o.strip = await p.evaluate(() => {
    const t = rdSpawn('civil');
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector(`[data-rbay="${t.id}"]`).click();
    return t.bay === 'watch' && !!w.querySelector(`[data-bay="watch"] [data-strip="${t.id}"]`);
  });
  // the scope explains itself: map key, status line, and plain hints that flag a low drone closing on the airfield
  o.explain = await p.evaluate(() => {
    const t = Object.assign(rdSpawn('drone'), { x: 50, y: 70, hdg: 0 });
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar'),
      cues = w.querySelector('.rd-cues')?.textContent || '';
    const ok =
      w.querySelectorAll('.rd-key li').length >= 8 &&
      /R-4808 (HOT|COLD)/.test(w.querySelector('.rd-hud')?.textContent || '') &&
      /No flight plan/.test(cues) &&
      /Heading for VANTA-3/.test(cues) &&
      !!w.querySelector(`[data-rtk="${t.id}"] .thr`) &&
      !!w.querySelector('.rd-pred.warn');
    t.gone = true;
    return ok;
  });
  o.strayRadio = await decide('stray', 'light', 'log', 'radio');
  o.strayNoRadio = !(await decide('stray', 'light', 'log'));
  const inf0 = await p.evaluate(() => progress.infractions.length);
  o.veil = !(await decide('veil', 'unknown', 'intercept'));
  await p.waitForTimeout(200);
  o.veilCost = await p.evaluate(
    n => progress.infractions.length === n + 1 && /compartmented range/.test(progress.infractions[0].what),
    inf0
  );
  o.ghost = await decide('ghost', 'unknown', 'report');
  o.score = await p.evaluate(() => [progress.radar.ok, progress.radar.bad]);
  // a drone nobody stops overflies the runway
  o.breach = await p.evaluate(() => {
    const t = rdSpawn('drone');
    t.x = 50;
    t.y = 51;
    rdTick();
    return t.res && t.res.act === 'missed' && progress.infractions[0].what.includes('drone');
  });
  // radio replies
  o.radio = await p.evaluate(() => {
    const t = rdSpawn('civil');
    rdSel = t.id;
    refreshApp('radar');
    windows.get('radar').querySelector('[data-rradio]').click();
    return /J-19/.test(windows.get('radar').querySelector('.rd-talk')?.textContent || '');
  });
  // pin the track to the board as evidence
  await p.evaluate(() => windows.get('radar').querySelector('[data-evpin]').click());
  o.evCard = await p.evaluate(() =>
    progress.pins.some(x => x.id.startsWith('ev:') && progress.wev[x.id].k === 'track')
  );
  for (const t of ['notes', 'log', 'tiers']) {
    await p.evaluate(t => document.querySelector(`[data-rtab="${t}"]`).click(), t);
    await p.waitForTimeout(150);
  }
  o.tabs = await p.evaluate(() => document.querySelectorAll('.rd-tier').length === RADAR_TIERS.length);
  // the board's Case tab: a wrong answer, then the right one with the right cards
  await p.evaluate(() => {
    for (const id of ['FO-033', 'OP-016']) pinRecord(id, true);
    wallTab = 'case';
    openApp('board');
  });
  await p.waitForTimeout(400);
  const present = (ans, cards) =>
    p.evaluate(
      ([ans, cards]) => {
        const f = document.querySelector('[data-case="k-478"]');
        f.querySelector(`[name="a"][value="${ans}"]`).checked = true;
        for (const c of cards) f.querySelector(`[name="c"][value="${c}"]`).checked = true;
        f.querySelector('button.action').click();
        return progress.cases['k-478']?.ok;
      },
      [ans, cards]
    );
  o.caseNo = (await present(0, ['FO-033'])) === 'no';
  await p.evaluate(() => (progress.cases['k-478'].at = 0) || refreshApp('board'));
  o.caseWeak = (await present(1, ['FO-033'])) === 'weak';
  await p.evaluate(() => (progress.cases['k-478'].at = 0) || refreshApp('board'));
  o.caseYes = (await present(1, ['FO-033', 'OP-016'])) === 'yes';
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-case.png' });
  o.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  o.errs = errs;
  console.log(JSON.stringify(o));
  await b.close();
})();
