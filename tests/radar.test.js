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
    // on its wing, waiting for an order
    const held = pr.hold === tg.id && tg.held && !tg.res && !!document.querySelector('.rd-steer [data-rord]');
    document.querySelector('.rd-steer [data-rord="shoot"]').click();
    return held && tg.res?.ok && tg.res.act === 'shoot' && pr.gone && tg.gone;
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
  // a redraw keeps the side panel (a plain aside, no class) where it was scrolled
  o.asideKeep = await p.evaluate(() => {
    const a = windows.get('radar').querySelector('.rd-split aside');
    a.style.maxHeight = '200px';
    a.scrollTop = 120;
    const want = a.scrollTop;
    windows.get('radar')._html = null;
    refreshApp('radar');
    const b = windows.get('radar').querySelector('.rd-split aside');
    b.style.maxHeight = '200px';
    return want > 0 && b !== a;
  });
  // the new watch: strikes from the tests above would suspend the station, so start clean
  await p.evaluate(() => {
    Object.assign(Q('air'), { done: true, strikes: 0, suspended: false });
    RD().on = true;
    qualReset('air');
    refreshApp('radar');
  });
  // emergency codes and the new threats, each decided the right way
  o.nordo = await decide('nordo', 'airliner', 'log');
  o.hijack = await decide('hijack', 'airliner', 'report');
  o.jam = await decide('jam', 'jamming', 'report');
  o.loiter = await decide('loiter', 'light', 'report');
  o.hijackScramble = !(await decide('hijack', 'airliner', 'intercept'));
  // a mayday is talked down over the radio and lands; the radio button explains guard
  o.mayday = await p.evaluate(() => {
    const t = rdSpawn('mayday');
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar'),
      explained = /121\.5 MHz/.test(w.querySelector('.rd-guard')?.textContent || '');
    w.querySelector('[data-rradio]').click();
    windows.get('radar').querySelector('[data-rsay="1"]').click(); // divert to Aske: refused, still in trouble
    const again = !t.landing && t.opts?.length === 1;
    windows.get('radar').querySelector('[data-rsay="0"]').click(); // cleared to land
    Object.assign(t, { x: 50.5, y: 50.5 });
    rdTick();
    return (
      explained &&
      again &&
      t.res?.ok &&
      t.res.act === 'assist' &&
      !!windows.get('radar').querySelector('.rd-fx.k-landed')
    );
  });
  o.maydayDitch = await p.evaluate(() => {
    const t = rdSpawn('mayday');
    t.die = Date.now() - 1;
    rdTick();
    return t.res?.act === 'missed' && /distress/.test(progress.infractions[0].what);
  });
  // a storm over the airfield grounds the pair, hides tracks inside it, and the scope says so
  o.storm = await p.evaluate(() => {
    rdStorm = { x: 50, y: 50, r: 13 };
    const t = rdSpawn('drone');
    Object.assign(t, { x: 48, y: 52 });
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector('[data-rcls]').value = 'drone';
    w.querySelector('[data-ract="intercept"]').click();
    const ok =
      rdGrounded() &&
      !rdPair() &&
      !t.res &&
      !!w.querySelector(`[data-rtk="${t.id}"].wx`) &&
      /grounded/.test(w.querySelector('.rd-hud').textContent);
    rdStorm = null;
    t.gone = true;
    return ok;
  });
  // the side view shows every track by height
  o.prof = await p.evaluate(() => document.querySelectorAll('.rd-prof .rd-pd').length >= rdLive().length - 1);
  // a conflict: two airliners head-on at one level; a climb over the radio separates them
  o.conflict = await p.evaluate(() => {
    const a = rdSpawn('conflict'),
      b = rdTracks[rdTracks.length - 1];
    Object.assign(a, { x: 30, y: 25, hdg: 90, spd: 450, alt: 35000 });
    Object.assign(b, { x: 60, y: 25, hdg: 270, spd: 450, alt: 35000 });
    rdTick();
    rdSel = a.id;
    refreshApp('radar');
    const w = windows.get('radar'),
      seen =
        !!w.querySelector('.rd-cf line') &&
        /CONFLICT/.test(w.querySelector('.rd-hud').textContent) &&
        /CONFLICT/.test(w.querySelector('.rd-cues').textContent);
    w.querySelector('[data-rradio]').click();
    const climb = /climb/.test(w.querySelector('[data-rsay="0"]').textContent);
    windows.get('radar').querySelector('[data-rsay="0"]').click();
    a.alt = a.climb;
    rdTick();
    const ok = seen && climb && a.climb === 37000 && RD().log[0].act === 'separate' && RD().log[0].ok;
    a.gone = b.gone = true;
    return ok;
  });
  o.sepLost = await p.evaluate(() => {
    const a = rdSpawn('conflict'),
      b = rdTracks[rdTracks.length - 1];
    Object.assign(a, { x: 40, y: 30, hdg: 90, alt: 33000 });
    Object.assign(b, { x: 41, y: 30, hdg: 270, alt: 33000 });
    rdTick();
    const ok = RD().log[0].act === 'separate' && !RD().log[0].ok;
    a.gone = b.gone = true;
    return ok;
  });
  // an escort order: scramble at REACH 41, catch it, order shadow, and it lands with the pair on its wing
  o.escort = await p.evaluate(() => {
    const t = rdSpawn('vip');
    Object.assign(t, { x: 60, y: 40 });
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector('[data-rcls]').value = 'military';
    w.querySelector('[data-ract="intercept"]').click();
    const pr = rdPair();
    Object.assign(pr, { x: t.x + 1, y: t.y, spd: 480 });
    rdTick();
    document.querySelector('.rd-steer [data-rord="shadow"]').click();
    const ok = t.res?.ok && t.escorted && !pr.gone;
    Object.assign(t, { x: 50.5, y: 50.5 });
    rdTick();
    rdTick();
    return ok && t.gone && rdFx?.k === 'escort' && pr.gone;
  });
  // a smuggler goes dark over the coast; forced down by the pair, it lands at VANTA-3
  o.smuggleLand = await p.evaluate(() => {
    const t = rdSpawn('smuggle');
    Object.assign(t, { x: 20.5, y: 50 });
    rdTick();
    const dark = t.dark && !t.sq;
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector('[data-rcls]').value = 'light';
    w.querySelector('[data-ract="intercept"]').click();
    const pr = rdPair();
    Object.assign(pr, { x: t.x + 1, y: t.y, spd: 480 });
    rdTick();
    rdOrder('land');
    const ok = dark && t.res?.ok && t.landing;
    t.gone = true;
    rdTick();
    return ok && !rdPair();
  });
  // or it drops below the radar at a strip: mark the spot, then report it
  o.smuggleMark = await p.evaluate(() => {
    const t = rdSpawn('smuggle');
    Object.assign(t, { x: t.strip.x - 0.5, y: t.strip.y });
    rdTick();
    rdSel = t.id;
    refreshApp('radar');
    const low = t.low && !!document.querySelector(`.rd-tk.low[data-rtk="${t.id}"]`);
    document.querySelector('[data-rmark]').click();
    const el = document.querySelector(`.rd-tk.low[data-rtk="${t.id}"] .hit`),
      r = el.getBoundingClientRect();
    el.dispatchEvent(
      new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })
    );
    const marked = !!t.mark && !!document.querySelector('.rd-mark');
    const w = windows.get('radar');
    w.querySelector('[data-rcls]').value = 'light';
    w.querySelector('[data-ract="report"]').click();
    return low && marked && t.res?.ok;
  });
  // hints fade with your record: urgent only, then on request
  o.hints = await p.evaluate(() => {
    const ok0 = RD().ok,
      t = rdSpawn('civil');
    rdSel = t.id;
    RD().ok = 20;
    refreshApp('radar');
    const mid = !/Flight plan on file/.test(document.querySelector('.rd-cues').textContent);
    RD().ok = 50;
    refreshApp('radar');
    const off = !document.querySelector('.rd-cues ul') && !!document.querySelector('[data-rhint]');
    document.querySelector('[data-rhint]').click();
    const shown = !!document.querySelector('.rd-cues ul');
    RD().ok = ok0;
    t.gone = true;
    return mid && off && shown;
  });
  // the rush, a normal spell, a quiet one; and the Air Watch sounds play
  o.rush = await p.evaluate(
    () =>
      rdPhaseNow(0) === 'rush' &&
      rdPhaseNow(RADAR_RUSH_MS) === '' &&
      rdPhaseNow(RADAR_RUSH_MS * 2) === 'quiet' &&
      ['rdradio', 'rdalarm', 'rdconflict', 'rdjet'].every(k => snd.play(k) > 0)
  );
  // handing over the watch gives a graded report
  o.report = await p.evaluate(() => {
    windows.get('radar').querySelector('.rd-top [data-rwatch]').click();
    const w = windows.get('radar'),
      ok =
        !progress.radar.on &&
        !!w.querySelector('.rd-report .rd-grade') &&
        w.querySelectorAll('.rd-nums span').length >= 5;
    w.querySelector('.rd-report [data-rwatch]').click();
    return ok && progress.radar.on && !windows.get('radar').querySelector('.rd-report');
  });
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
