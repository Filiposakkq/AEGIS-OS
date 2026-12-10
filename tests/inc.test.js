// Linked incidents (Batch F): one event across the stations on duty, the incident board on each station,
// legs settled by each station's own task or by the world, a deadline that marks the rest missed.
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
  // every station qualified and on duty
  await p.evaluate(() => {
    progress.rank = 4;
    progress.open = sealed.map(s => s.id);
    progress.briefed.push('NIGHTGLASS', 'KESTREL');
    ['air', 'site', 'out', 'cmd', 'kes'].forEach(k => (Q(k).done = true));
    ['site', 'out', 'kes'].forEach(k => (progress[k].on = true));
    openApp('out');
  });
  await p.waitForTimeout(600);
  // storm night: the airfield, KESTREL and the site mains, one board
  ok(
    await p.evaluate(() => {
      stormStart(60000, false);
      const n = incNow;
      return (
        n?.kind === 'storm' &&
        n.legs.map(l => l.app).join() === 'out,kes,site' &&
        n.legs[0].task?.kind === 'snow' &&
        ['swell', 'window'].includes(n.legs[1].task?.kind) &&
        !!document.querySelector('.window[data-id="out"] .inc-strip .leg.wait')
      );
    }),
    'a storm opens a linked incident on the stations on duty, shown on the board'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-inc.png' });
  ok(
    await p.evaluate(() => {
      const [a, k] = incNow.legs;
      a.task.res = { ok: true };
      k.task.res = { ok: false };
      mainsLoss('test');
      incTick();
      const waiting = incNow.legs[2].res === null;
      mainsBack('test');
      incTick();
      const r = progress.incs?.[0];
      return (
        waiting &&
        !!incNow.over &&
        r.id === incNow.id &&
        r.legs.map(l => l.res).join() === 'true,false,true' &&
        !!document.querySelector('.window[data-id="out"] .inc-strip.done')
      );
    }),
    'each leg settles from its own station; mains back settles power; the incident is kept'
  );
  // a leg left past the deadline is missed; tapping a leg opens that station
  ok(
    await p.evaluate(() => {
      incNow = null;
      wxEnd = 0;
      stormStart(60000, false);
      incNow.end = Date.now() - 1;
      incTick();
      return incNow.legs.every(l => l.res === false && l.late) && /missed/.test(incStrip());
    }),
    'past the deadline every open leg is missed'
  );
  await p.click('.window[data-id="out"] .inc-strip [data-incgo="kes"]');
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!windows.get('kes')?.querySelector('.inc-strip')), 'a leg opens its station');
  ok(
    await p.evaluate(() => {
      incNow = null;
      wxEnd = 0;
      ['site', 'kes'].forEach(k => (progress[k].on = false));
      stormStart(60000, false);
      return !incNow;
    }),
    'with one station on duty nothing is linked'
  );
  // evacuation: Site Command empties the site; Site Control holds, then finds the missing person's last read
  await p.evaluate(() => {
    incNow = null;
    ['site', 'cmd'].forEach(k => (progress[k].on = true));
    closeWindow(windows.get('kes'));
    closeWindow(windows.get('out'));
    openApp('site');
  });
  await p.waitForTimeout(400);
  ok(
    await p.evaluate(() => {
      const t = cmdSpawn('fire');
      cmdChoose(t, 'evac');
      cmdExitPick(t, 'W');
      cmdGo(t);
      const held =
        incNow?.kind === 'evac' &&
        incNow.legs.map(l => l.app).join() === 'cmd,site' &&
        /Badge desk held|evacuating/.test(windows.get('site').textContent) &&
        !windows.get('site').querySelector('[data-sp="voss"]');
      const a = siteOpen()[0],
        born = a?.born;
      siteTick(Date.now() + 5000);
      return held && (!a || a.born > born);
    }),
    'an evacuation holds Site Control: plan empty, desk held, alarms wait'
  );
  ok(
    await p.evaluate(() => {
      const t = cmdTasks[0];
      t.ev.at -= 8000;
      cmdTick();
      incTick();
      refreshApp('site');
      const l = incSiteLeg(),
        btn = windows.get('site').querySelector(`[data-slast="${l.room}"]`);
      btn.click();
      const toCmd = /Site Control: last badge read in/.test(cmdEvacHtml(t));
      cmdMiss(t, 'fire');
      incTick();
      return l.reads.length === 3 && toCmd && !!incNow.over && progress.incs[0].legs.every(x => x.res);
    }),
    'the muster count asks Site Control for the last badge read, which goes to Site Command'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-inc-evac.png' });
  // intruder chase: Site Control tracks them, Site Command locks down, every door refuses them, Security catches them
  ok(
    await p.evaluate(async () => {
      incNow = null;
      cmdAllClear();
      siteAlarms = [];
      siteIntr = null;
      const a = siteSpawn('intruder'),
        n = incNow,
        f = cmdOpen().find(t => t.kind === 'fence');
      const linked =
        n?.kind === 'chase' && n.legs.map(l => l.app).join() === 'cmd,site'.split(',').reverse().join() && !!f;
      const seen = /Site Control has them/.test(cmdTaskHtml(f));
      cmdChoose(f, 'lock');
      cmdWho(f, f.away === 'lead' ? 'quill' : 'lead');
      cmdAuthPick(f, cmdAuth(f.ch));
      siteResolve(a, 'report');
      // run the plan until Security gets there
      for (let i = 0; i < 120 && !a.res; i++) siteIntrTick(Date.now() + i * 1000); // one plan step a second
      incTick();
      return (
        linked && seen && progress.cmd.lock && a.res?.ok && !!incNow.over && progress.incs[0].legs.every(l => l.res)
      );
    }),
    'an intruder links Site Control and Site Command; the lockdown shuts every door; caught in the corridor'
  );
  // relay down, ship blind: jamming on the North Relay cuts KESTREL's data link; recover SKATE-4
  ok(
    await p.evaluate(() => {
      incNow = null;
      outJam = null;
      KS().on = true;
      KS().rov = 'down';
      const t = outSpawn('jam'),
        n = incNow,
        k = n?.legs[1]?.task;
      const linked = n?.kind === 'relay' && n.legs.map(l => l.app).join() === 'out,kes' && k?.kind === 'blind';
      kesDo(k, 'recover');
      t.res = { ok: true };
      incTick();
      return linked && KS().rov === 'deck' && !!incNow.over && progress.incs[0].legs.every(l => l.res);
    }),
    'jamming on the relay blinds KESTREL: recovering SKATE-4 settles its leg'
  );
  // after-action report on the closed board, and a medal for each kind handled cleanly
  ok(
    await p.evaluate(() => {
      openApp('out');
      refreshApp('out');
      const aar = document.querySelector('.window[data-id="out"] .inc-strip.done .inc-aar');
      medalTick();
      const m = progress.medals;
      return (
        !!aar &&
        aar.querySelector('.g').textContent === 'A' &&
        /jammed relay/.test(aar.textContent) &&
        ['incevac', 'incchase', 'increlay'].every(id => m.includes(id)) &&
        !m.includes('incstorm')
      );
    }),
    'a closed incident shows the after-action report; clean incidents earn their medals, a missed leg does not'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-inc-aar.png' });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
