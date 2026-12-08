// Site Command (tier 4): rank gate, a lockdown that needs the authenticator, a fire that lifts it,
// the clock cut (paper first), and a test alarm that needs no action.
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
    progress.rank = 3;
    openApp('cmd');
  });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector('.rd-closed') && !progress.cmd.on), 'locked below REFERENCE');
  await p.evaluate(() => {
    closeWindow(windows.get('cmd'));
    progress.rank = 4;
    progress.open = sealed.map(s => s.id);
    Q('cmd').done = true;
    openApp('cmd');
  });
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(() => progress.cmd.on && cmdOpen().length === 1 && !!document.querySelector('.cm-site')),
    'opening takes the desk with a situation'
  );
  // the test alarm: log it
  await p.click('.window[data-id="cmd"] [data-cact$=":none"]');
  ok(await p.evaluate(() => cmdTasks[0].res.ok), 'a posted alarm test needs no action');
  // a copied badge: lockdown asks for the authenticator; pick it through the UI
  await p.evaluate(() => (cmdSpawn('clone'), cmdDraw(true)));
  await p.click('.window[data-id="cmd"] [data-cact$=":lock"]');
  const g = await p.evaluate(() => cmdAuth(cmdOpen()[0].ch));
  await p.click(`.window[data-id="cmd"] [data-cauth$=":${g}"]`);
  ok(await p.evaluate(() => cmdTasks[0].res.ok && progress.cmd.lock), 'lockdown with the right authenticator');
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-cmd.png' });
  // a fire under lockdown: evacuate, which lifts it
  ok(
    await p.evaluate(() => {
      const t = cmdSpawn('lockfire');
      cmdChoose(t, 'evac');
      return t.res.ok && progress.cmd.evac && !progress.cmd.lock;
    }),
    'a fire lifts the lockdown'
  );
  // the clock jump: cutting without printing the log is wrong; paper first is right
  ok(
    await p.evaluate(() => {
      const a = cmdSpawn('slew');
      cmdChoose(a, 'cut');
      cmdAuthPick(a, 'XX');
      const b = cmdSpawn('slew');
      cmdPaper(b);
      cmdChoose(b, 'cut');
      cmdAuthPick(b, cmdAuth(b.ch));
      return !a.res.ok && b.res.ok && cmdCut();
    }),
    'the clock cut needs the authenticator and the printed log'
  );
  await p.evaluate(() => {
    cmdTab = 'clocks';
    cmdDraw(true);
  });
  ok(await p.evaluate(() => !!document.querySelector('.cm-clk .x')), 'the clocks diagram shows the cut');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
