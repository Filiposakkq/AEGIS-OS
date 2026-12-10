// Outstations (tier 3): rank gate, the airfield checklists (landing, snow and the plough, a vehicle on the runway,
// Hangar 2), the North Relay (a failed link, secret traffic on HF, the link not in the plan) and Air Watch's
// alert pair coming home to a landing task.
const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h, out = __dirname + '/out'] = process.argv;
  const b = await chromium.launch();
  const mob = +w < 700;
  const p = await b.newPage({ viewport: { width: +w, height: +h }, isMobile: mob, hasTouch: mob });
  await p.addInitScript(
    () => (sessionStorage.setItem('aegis-auth', '1'), localStorage.setItem('aegis-induct', 'skip'))
  );
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url);
  await p.waitForTimeout(1800);
  await p.evaluate(() => (document.querySelector('#lockscreen').style.display = 'none'));
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  await p.evaluate(() => {
    progress.rank = 2;
    openApp('out');
  });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector('.rd-closed') && !progress.out.on), 'locked below INVESTIGATOR');
  await p.evaluate(() => {
    closeWindow(windows.get('out'));
    progress.rank = 3;
    Q('out').done = true;
    openApp('out');
  });
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(() => progress.out.on && outOpen().length === 1 && !!document.querySelector('.os-af .rwy')),
    'opening takes the desk with a landing task'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-out.png' });
  // landing: confirming before the checklist is complete is wrong; set the controls through the UI, then right
  ok(
    await p.evaluate(() => {
      const t = outOpen()[0];
      outConfirm(t);
      return t.res && !t.res.ok;
    }),
    'clearing a landing with the cables down is wrong'
  );
  for (const s of ['lights:high', 'arr:up', 'rwy:open']) {
    await p.evaluate(() => outDraw(true));
    await p.click(`.window[data-id="out"] [data-oset="${s}"]`);
  }
  ok(
    await p.evaluate(() => {
      const t = outSpawn('land');
      outDraw(true);
      const all = !windows.get('out').querySelector('.os-check li:not(.ok)');
      windows.get('out').querySelector(`[data-oconf="${t.id}"]`).click();
      return all && t.res.ok && outVeh.some(v => v.kind === 'jet');
    }),
    'every line ticked: cleared to land, the jet lands'
  );
  // snow: the plough refuses an open runway, clears a closed one
  ok(
    await p.evaluate(() => {
      const t = outSpawn('snow');
      outPlough();
      const refused = !outVeh.some(v => v.kind === 'plough');
      outSet('rwy', 'closed');
      outPlough();
      for (let i = 0; i < 60; i++) outTick();
      outSet('rwy', 'open');
      outConfirm(t);
      return refused && outSnow === 0 && t.res.ok;
    }),
    'snow: plough on a closed runway, then open and report'
  );
  // a vehicle on the runway blocks everything until it is called off
  ok(
    await p.evaluate(() => {
      const t = outSpawn('incursion');
      for (let i = 0; i < 20; i++) outTick();
      const blocked = !outClear();
      outFuelOff();
      for (let i = 0; i < 20; i++) outTick();
      outConfirm(t);
      return blocked && outClear() && t.res.ok;
    }),
    'FUEL 2 on the runway, called off'
  );
  // wind shift: the runway in use no longer fits; switching runways through the UI fixes it
  ok(
    await p.evaluate(() => {
      OT().af.use = '09/27';
      const t = outSpawn('wind'),
        bad = !outVal('xwind'),
        land = outSpawn('land'),
        held = !outMet(land, ['xwind', true]);
      outDraw(true);
      windows.get('out').querySelector('[data-oset="use:04/22"]').click();
      outConfirm(t);
      const fixed = t.res.ok && OT().af.use === '04/22' && outMet(land, ['xwind', true]);
      outGrade(land, true, 'test');
      outWind = [...OUT_WIND.base];
      OT().af.use = '09/27';
      return bad && held && fixed;
    }),
    'wind shift: crosswind past the limit blocks a landing; change runways'
  );
  // wildlife: blocks a landing until the bird patrol drives out and scares it off
  ok(
    await p.evaluate(() => {
      const t = outSpawn('wild'),
        land = outSpawn('land'),
        blocked = outNeed(land).some(n => !outMet(land, n));
      outDraw(true);
      windows.get('out').querySelector('[data-opatrol]').click();
      for (let i = 0; i < 80 && (outWild || !outClear()); i++) outTick();
      outConfirm(t);
      outConfirm(land);
      return blocked && !outWild && t.res.ok && land.res.ok;
    }),
    'wildlife: bird patrol disperses it, then the landing is clear'
  );
  // Hangar 2: closing it is an infraction and Kade calls
  ok(
    await p.evaluate(() => {
      const n = progress.infractions.length,
        t = outSpawn('hangar2');
      outChoose(t, 'close');
      return !t.res.ok && progress.infractions.length === n + 1;
    }),
    'operating Hangar 2 is an infraction'
  );
  // the relay: a failed link, rerouted through the UI
  await p.evaluate(() => {
    outTab = 'relay';
    OT().route = { ...OUT_ROUTE_START };
    window.__t = outSpawn('fade');
    outDraw(true);
  });
  const link = await p.evaluate(() => window.__t.link);
  ok(await p.evaluate(() => !!document.querySelector('.os-nr .ln.down')), 'the failed link is drawn down');
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-out-relay.png' });
  for (const [ch] of await p.evaluate(l => OUT_CHANS.filter(c => OT().route[c[0]] === l), link)) {
    await p.evaluate(() => outDraw(true));
    await p.click(`.window[data-id="out"] [data-oroute="${ch}:${link === 'FIB' ? 'MW' : 'FIB'}"]`);
  }
  ok(
    await p.evaluate(() => {
      const t = window.__t;
      outConfirm(t);
      return t.res.ok;
    }),
    'traffic moved off the failed link'
  );
  ok(
    await p.evaluate(() => {
      const n = progress.infractions.length;
      outRoute('VOICE', 'HF');
      outRoute('VOICE', 'MW');
      return progress.infractions.length === n + 1;
    }),
    'secret traffic on HF is an infraction'
  );
  ok(
    await p.evaluate(() => {
      const t = outSpawn('ghost');
      outDraw(true);
      const drawn = !!windows.get('out').querySelector('.os-nr .ln.ghost');
      outChoose(t, 'report');
      return drawn && t.res.ok;
    }),
    'the link not in the plan: report it'
  );
  // Air Watch: the alert pair coming home asks the airfield for a landing
  ok(
    await p.evaluate(() => {
      outTasks = [];
      outPairHome();
      return outOpen().some(t => t.kind === 'land');
    }),
    'the alert pair coming home makes a landing task'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
