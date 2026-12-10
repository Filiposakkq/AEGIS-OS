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
  // the two-person rule: the card holder who is here countersigns
  const here = await p.evaluate(() => (cmdOpen()[0].away === 'lead' ? 'quill' : 'lead'));
  await p.click(`.window[data-id="cmd"] [data-cwho$=":${here}"]`);
  const g = await p.evaluate(() => cmdAuth(cmdOpen()[0].ch));
  await p.click(`.window[data-id="cmd"] [data-cauth$=":${g}"]`);
  ok(await p.evaluate(() => cmdTasks[0].res.ok && progress.cmd.lock), 'lockdown with the right authenticator');
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-cmd.png' });
  // a fire under lockdown: evacuate through the UI, which lifts it; doors away from the smoke, then the count
  await p.evaluate(() => (cmdSpawn('lockfire'), cmdDraw(true)));
  const id = await p.evaluate(() => cmdOpen()[0].id);
  await p.click(`.window[data-id="cmd"] [data-cact="${id}:evac"]`);
  ok(await p.evaluate(() => !cmdTasks[0].res && cmdTasks[0].ev.phase === 'exits'), 'evacuate asks for the doors');
  await p.click(`.window[data-id="cmd"] [data-cexit="${id}:S"]`);
  await p.click(`.window[data-id="cmd"] [data-cexit="${id}:E"]`);
  await p.click(`.window[data-id="cmd"] [data-cgo="${id}"]`);
  await p.waitForTimeout(1200);
  ok(
    await p.evaluate(() => progress.cmd.evac && !progress.cmd.lock && !!document.querySelector('.cm-site .pp')),
    'the alarm lifts the lockdown and the building empties'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-cmd-evac.png' });
  await p.evaluate(() => ((cmdTasks[0].ev.at -= 8000), cmdTick()));
  await p.click(`.window[data-id="cmd"] [data-cmiss="${id}:fire"]`);
  ok(
    await p.evaluate(() => cmdTasks[0].res.ok),
    'a fire lifts the lockdown; the missing name goes to the fire service'
  );
  // smoke at the south door: sending people that way is wrong, and so is sending a warden back in
  ok(
    await p.evaluate(() => {
      const t = cmdSpawn('fire');
      cmdChoose(t, 'evac');
      cmdExitPick(t, 'S');
      cmdGo(t);
      t.ev.at -= 8000;
      cmdTick();
      cmdMiss(t, 'fire');
      const u = cmdSpawn('fire');
      cmdChoose(u, 'evac');
      cmdExitPick(u, 'W');
      cmdGo(u);
      u.ev.at -= 8000;
      cmdTick();
      cmdMiss(u, 'warden');
      return !t.res.ok && !u.res.ok && /South door/.test(progress.cmd.log[1].what);
    }),
    'the smoke door and a warden sent back in are wrong'
  );
  // the threat call: ask where and when, then keep people away from the device
  await p.evaluate(() => {
    const t = cmdSpawn('threat');
    t.dev = 'W';
    cmdDraw(true);
  });
  const tid = await p.evaluate(() => cmdOpen()[0].id);
  await p.click(`.window[data-id="cmd"] [data-cq="${tid}:where"]`);
  await p.click(`.window[data-id="cmd"] [data-cq="${tid}:when"]`);
  ok(
    await p.evaluate(() => /bench by the west door/.test(document.querySelector('.cm-call').textContent)),
    'the caller says where'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-cmd-call.png' });
  ok(
    await p.evaluate(() => {
      const t = cmdOpen()[0];
      cmdChoose(t, 'evac');
      const marked = !!document.querySelector('.cm-site .ex.bad');
      cmdExitPick(t, 'S');
      cmdGo(t);
      t.ev.at -= 8000;
      cmdTick();
      cmdMiss(t, 'fire');
      const u = cmdSpawn('threat');
      cmdAsk(u, 'joke');
      cmdChoose(u, 'evac');
      cmdExitPick(u, 'S');
      cmdGo(u);
      u.ev.at -= 8000;
      cmdTick();
      cmdMiss(u, 'fire');
      return marked && t.res.ok && u.call.over && !u.res.ok;
    }),
    'a threat: ask where and when; a wasted call is wrong'
  );
  // the clock jump: cutting without printing the log is wrong; paper first is right
  ok(
    await p.evaluate(() => {
      const a = cmdSpawn('slew');
      cmdChoose(a, 'cut');
      cmdWho(a, a.away === 'lead' ? 'quill' : 'lead');
      cmdAuthPick(a, 'XX');
      const b = cmdSpawn('slew');
      cmdPaper(b);
      cmdChoose(b, 'cut');
      cmdWho(b, b.away === 'lead' ? 'quill' : 'lead');
      cmdAuthPick(b, cmdAuth(b.ch));
      return !a.res.ok && b.res.ok && cmdCut();
    }),
    'the clock cut needs the authenticator and the printed log'
  );
  // the two-person rule: not yourself, not someone away, not someone with no card
  ok(
    await p.evaluate(() =>
      ['self', 'away', 'timea'].every(k => {
        const t = cmdSpawn('fence');
        cmdChoose(t, 'lock');
        cmdWho(t, k === 'away' ? t.away : k);
        return t.res && !t.res.ok;
      })
    ),
    'the countersign comes from a card holder who is here'
  );
  // the write-ups: one per evacuation, lockdown and clock cut; file one right through the UI, one with the archive time
  ok(
    await p.evaluate(() => progress.cmd.reps.length === 5 && progress.cmd.log.some(e => /never written/.test(e.what))),
    'write-ups are due, the oldest drop off as never written'
  );
  await p.evaluate(() => {
    cmdTab = 'log';
    cmdDraw(true);
  });
  const r = await p.evaluate(() => progress.cmd.reps[0]);
  for (const k of ['what', 'did', 'who', 'at'])
    await p.selectOption(`.window[data-id="cmd"] .cm-rep[data-rep="${r.id}"] select[data-k="${k}"]`, r[k]);
  await p.evaluate(() => cmdDraw(true));
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-cmd-rep.png' });
  await p.click(`.window[data-id="cmd"] [data-cfile="${r.id}"]`);
  ok(
    await p.evaluate(
      id => !progress.cmd.reps.some(x => x.id === id) && /every line right/.test(progress.cmd.log[0].what),
      r.id
    ),
    'an accurate write-up is filed'
  );
  ok(
    await p.evaluate(() => {
      const r = progress.cmd.reps[0];
      cmdFile(r.id, { what: r.what, did: r.did, who: r.who, at: r.opts.at[1] });
      return !progress.cmd.log[0].ok && /site master clock/.test(progress.cmd.log[0].what);
    }),
    'the archive time in a write-up is wrong'
  );
  // guided drills: a quiet station, a coach that points at each step, nothing counts, the shift comes back
  const drills = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)),
      until = async f => {
        for (let i = 0; i < 40 && !f(); i++) await wait(100);
        return !!f();
      },
      q = s => windows.get('cmd').querySelector(s),
      tap = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true })),
      keep = cmdTasks.length,
      score = [progress.cmd.ok, progress.cmd.bad],
      out = {};
    cmdTab = 'drill';
    cmdDraw(true);
    out.list = document.querySelectorAll('.rd-drill').length === CMD_DRILLS.length;
    for (const x of CMD_DRILLS) {
      tap(q(`[data-cdrill="${x.id}"]`));
      out[x.id + 'Quiet'] = cmdTasks.length === 1;
      for (let n = 0; n < 40 && !cmdDrill.end; n++) {
        if (!(await until(() => q('.rd-hl') || cmdDrill.end))) break;
        const el = q('.rd-hl');
        if (!el) continue;
        if (el.matches('button, [data-kmark]')) tap(el);
        cmdTasks.forEach(t => t.ev?.at && (t.ev.at -= 8000));
        cmdTick();
        await wait(450);
      }
      out[x.id] = await until(() => progress.cmd.drills?.includes(x.id));
      tap(q('[data-cdrill-end]'));
    }
    // a wrong move offers a retry
    tap(q('[data-cdrill="lock"]'));
    await wait(100);
    tap(q('[data-cact$=":lock"]'));
    await wait(100);
    tap(q('[data-cwho$=":self"]'));
    out.retry = await until(() => q('.rd-coach.bad [data-cdrill="lock"]'));
    tap(q('[data-cdrill-end]'));
    out.counted = progress.cmd.ok !== score[0] || progress.cmd.bad !== score[1];
    out.back = !cmdDrill && cmdTasks.length === keep && cmdTab === 'drill';
    cmdTab = 'site';
    return out;
  });
  const drillsOk =
    drills.list &&
    ['evac', 'call', 'lock', 'slew'].every(k => drills[k] && drills[k + 'Quiet']) &&
    drills.retry &&
    !drills.counted &&
    drills.back;
  if (!drillsOk) console.log(JSON.stringify(drills));
  ok(drillsOk, 'drills: each runs to done on a quiet station, a wrong move offers a retry, nothing counts');
  // handing back shows the end-of-shift report; medals
  ok(
    await p.evaluate(() => {
      const q = s => windows.get('cmd').querySelector(s),
        tap = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const pre = progress.cmd.feats || {};
      progress.cmd.on = true;
      progress.cmd.feats = {};
      progress.cmd.w = {
        at: Date.now() - 600000,
        calls: [...Array(8).fill({ k: 'fire', ok: true }), { k: 'slew', ok: false }, { k: 'rep', ok: false }]
      };
      cmdDraw(true);
      tap(q('[data-cdesk]'));
      const rep =
        !progress.cmd.on &&
        q('.rd-grade')?.textContent === 'B' &&
        q('.rd-report').querySelectorAll('li').length === 2 &&
        !progress.cmd.w;
      const got = MEDALS.find(m => m.id === 'cmdclean').got();
      tap(q('.rd-report [data-cdesk]'));
      const again = progress.cmd.on && !cmdReport && !!progress.cmd.w && !q('.rd-report');
      progress.cmd.feats = {};
      stFeats({ calls: Array(9).fill({ k: 'x', ok: true }) }, cmdFeat);
      const clean = progress.cmd.feats.clean;
      progress.cmd.feats = {};
      return rep && !got && again && clean && pre.evac && !pre.call;
    }),
    'hand-back: report with grade and tips; medals from live feats and an A shift'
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
