// Site Control (tier 2): rank gate, taking the desk, alarms right/wrong/missed, escape routes, people refused at a
// locked door, breakers, op-47-8 undoing your lock on 4-11, the generator test, camera skew, score.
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
    progress.rank = 1;
    deskStrike = () => {}; // this test commits many infractions on purpose; strikes are covered in world.test.js
    openApp('site');
  });
  await p.waitForTimeout(300);
  ok(
    await p.evaluate(() => !!document.querySelector('.rd-closed') && !progress.site.on),
    'locked below SENIOR ANALYST'
  );
  await p.evaluate(() => {
    closeWindow(windows.get('site'));
    progress.rank = 2;
    Q('site').done = true;
    openApp('site');
  });
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(() => progress.site.on && siteOpen().length === 1 && !!document.querySelector('.st-alarm')),
    'opening takes the desk with one alarm'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-site.png' });
  // the plan is a drawing: every door on the desk sits in a wall, and the view zooms and resets
  ok(
    await p.evaluate(() => {
      const inWall = SITE_PLAN[1].doors.every(([, x, y, o]) => {
        const walls = [
          ...SITE_PLAN[1].rooms.map(r => r.slice(2, 6)),
          ...SITE_PLAN[1].corr.map(r => r.slice(1, 5)),
          SITE_PLAN[1].outline
        ];
        return (
          o === 'hatch' ||
          walls.some(([a, b, w, h]) =>
            o === 'h' ? (y === b || y === b + h) && x > a && x < a + w : (x === a || x === a + w) && y > b && y < b + h
          )
        );
      });
      const svg = windows.get('site').querySelector('svg[data-zp="plan1"]'),
        v0 = svg.getAttribute('viewBox');
      windows.get('site').querySelector('[data-zpz="plan1:1.6"]').click();
      const zoomed = svg.getAttribute('viewBox') !== v0 && svg.dataset.zin === '1';
      windows.get('site').querySelector('[data-zpr="plan1"]').click();
      return inWall && zoomed && svg.getAttribute('viewBox') === v0 && !!svg.querySelector('.dr .leaf');
    }),
    'doors sit in walls; the plan zooms and resets'
  );
  // answer through the UI
  const answer = (kind, act) =>
    p.evaluate(
      ([kind, act]) => {
        const a = siteSpawn(kind);
        siteDraw(true);
        windows.get('site').querySelector(`[data-sal="${a.id}"][data-sact="${act}"]`).click();
        return a.res.ok;
      },
      [kind, act]
    );
  ok(await answer('held', 'secure'), 'held door: secure is right');
  ok(await answer('tailgate', 'report'), 'tailgate: report is right');
  ok(!(await answer('hot', 'log')), 'hot inlet: log is wrong');
  ok(await answer('dip', 'log'), 'mains dip: log is right');
  // a perimeter alarm left for four minutes is missed, and an infraction
  ok(
    await p.evaluate(() => {
      const a = siteSpawn('held'),
        n = progress.infractions.length;
      a.born -= SITE_MISS_MS + 1000;
      siteTick();
      return a.res.act === 'missed' && progress.infractions.length === n + 1;
    }),
    'missed perimeter alarm is an infraction'
  );
  // locking an escape route
  ok(
    await p.evaluate(() => {
      const n = progress.infractions.length;
      siteLock('D-02', true);
      return progress.infractions.length === n + 1 && progress.site.locks['D-02'];
    }),
    'locking an escape route is an infraction'
  );
  // a locked door turns people back
  ok(
    await p.evaluate(() => {
      const pr = sitePeople[0];
      siteLock('D-04', true);
      const d = siteDoorPts('D-04').out;
      Object.assign(pr, { x: d.x, y: d.y, room: 'WATCHFLOOR', path: [{ ...d, swipe: 'D-04', to: 'ARCHIVE' }] });
      sitePeopleTick(Date.now());
      siteLock('D-04', false);
      return (
        siteSwipes[0].door === 'D-04' &&
        !siteSwipes[0].ok &&
        pr.room !== 'ARCHIVE' &&
        siteDoorState('D-04') === 'denied'
      );
    }),
    'locked door refuses a badge'
  );
  // opening a vital feeder is an infraction
  ok(
    await p.evaluate(() => {
      const n = progress.infractions.length;
      siteBreaker('Archive vault');
      const a = progress.infractions.length === n;
      siteBreaker('Archive vault');
      siteBreaker('Hall C (compute)');
      siteBreaker('Hall C (compute)');
      return a && progress.infractions.length === n + 1 && !progress.site.brk['Hall C (compute)'];
    }),
    'cutting Hall C is an infraction, the archive is not'
  );
  // Sublevel 4: the walker with no badge opens doors without a swipe, even a locked one, and can be reported
  ok(
    await p.evaluate(() => {
      progress.doorFlags.push('a-voss');
      siteLock('D-09', true);
      siteGhostSpawn();
      for (let i = 0; i < 40 && siteGhost?.opened.length < 1; i++) siteGhostTick(Date.now());
      const opened = siteGhost.opened[0]?.startsWith('') && siteSwipes[0].ghost && siteSwipes[0].door === 'D-09';
      siteLock('D-09', false);
      siteLvl = 4;
      siteSelD = 'ghost';
      siteDraw(true);
      const shown =
        !!windows.get('site').querySelector('.sp-bp .sp-p.ghost') &&
        !!windows.get('site').querySelector('[data-sghostrep]');
      const k = progress.site.ok;
      windows.get('site').querySelector('[data-sghostrep]').click();
      siteLvl = 1;
      return opened && shown && progress.site.ghostRep && progress.site.ok === k + 1;
    }),
    'Sublevel 4 walker: doors open with no badge, reported'
  );
  // op-47-8 releases your lock on 4-11
  ok(
    await p.evaluate(() => {
      siteLock('D-10', true);
      siteTimers.d10 = Date.now() - 1;
      siteTick();
      return !progress.site.locks['D-10'] && ST().log[0].note === 'op-47-8';
    }),
    'op-47-8 undoes the 4-11 lock'
  );
  // generator test: counts once a day, and Varga calls
  ok(
    await p.evaluate(() => {
      const k = progress.site.ok;
      siteGen = Date.now() - SITE_GEN_MS - 1;
      siteTick();
      siteGen = Date.now() - SITE_GEN_MS - 1;
      siteTick();
      return progress.site.gen === siteToday() && progress.site.ok === k + 1;
    }),
    'generator test counts once a day'
  );
  // camera skew is shown once Sublevel 4 is known, and flagging it calls Rusk
  await p.evaluate(() => {
    progress.doorFlags.push('a-voss');
    siteSelD = 'CAM-10';
    siteLvl = 4;
    siteDraw(true);
  });
  ok(await p.evaluate(() => /\+660\.0 s/.test(windows.get('site').textContent)), 'CAM-10 runs 660 s ahead');
  await p.click('.window[data-id="site"] [data-sskew]');
  ok(await p.evaluate(() => progress.site.skew && score() > 0), 'skew flagged');
  for (const t of ['power', 'time']) {
    await p.evaluate(t => {
      siteTab = t;
      siteDraw(true);
    }, t);
    ok(await p.evaluate(() => !!windows.get('site').querySelector('.st-table')), t + ' tab draws');
    if (t === 'power') {
      ok(
        await p.evaluate(() => !!windows.get('site').querySelector('.sp-power [data-sbrk]')),
        'power diagram has breakers'
      );
      ok(
        await p.evaluate(() => /\d+ A/.test(windows.get('site').querySelector('.sp-power').textContent)),
        'feeders show amps'
      );
      if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-site-power.png' });
    }
  }
  // footage before a door alarm: the frame's time matches one reader swipe, and that is who to name
  ok(
    await p.evaluate(() => {
      siteTab = 'plan';
      siteLvl = 1;
      const a = siteSpawn('tailgate'),
        c = a.clip,
        at = c.frames[c.k].at,
        sw = c.swipes.filter(([t]) => Math.abs(t - at) < 5000);
      siteDraw(true);
      const w = windows.get('site');
      w.querySelector(`[data-sfoot="${a.id}"]`).click();
      const shown = !!w.querySelector('.sp-frame') && w.querySelectorAll('.sp-swipes li').length === c.swipes.length;
      w.querySelector('[data-sclip="1"]').click();
      const k0 = ST().ok;
      w.querySelector('[data-swho]').value = c.who;
      w.querySelector(`[data-sname="${a.id}"]`).click();
      return shown && siteClipI === 1 && sw.length === 1 && sw[0][1] === c.who && a.named?.ok && ST().ok === k0 + 1;
    }),
    'footage: name the one whose swipe matches the frame'
  );
  // the intruder: called in and both target doors locked, Security catches them in the corridor
  const intruder = (report, lock) =>
    p.evaluate(
      ([report, lock]) => {
        for (const d of ['D-04', 'D-05']) delete ST().locks[d];
        if (lock) for (const d of ['D-04', 'D-05']) ST().locks[d] = true;
        const a = siteSpawn('intruder');
        if (report) siteResolve(a, 'report');
        let t = Date.now();
        for (let i = 0; i < 120 && !a.res; i++) siteTick((t += 1000));
        for (const d of ['D-04', 'D-05']) delete ST().locks[d];
        return [!!a.res, a.res?.ok, !siteIntr];
      },
      [report, lock]
    );
  const caught = await intruder(true, true),
    lost = await intruder(false, false);
  ok(caught[0] && caught[1] && caught[2], 'intruder: called in, doors locked ahead, caught');
  ok(lost[0] && !lost[1] && lost[2], 'intruder: left alone, they reach a room');
  // G1 derated: shed offices and intake and it holds; shed the archive and it is a wrong call; do nothing and it trips
  const derate = open =>
    p.evaluate(open => {
      ST().brk = {};
      const a = siteSpawn('derate');
      siteTab = 'power';
      siteDraw(true);
      const box = !!windows.get('site').querySelector('[data-pw="lim"]');
      for (const n of open) siteBreaker(n);
      let t = Date.now();
      for (let i = 0; i < 60 && !a.res; i++) siteTick((t += 1000));
      ST().brk = {};
      siteTab = 'plan';
      return [box, !!a.res, a.res?.ok, siteGenPhase()];
    }, open);
  const dOk = await derate(['Offices', 'Intake bay']),
    dArch = await derate(['Archive vault', 'Offices']),
    dTrip = await derate([]);
  ok(dOk[0] && dOk[1] && dOk[2] && dOk[3] === '', 'derate: shed offices and intake, G1 holds, mains back');
  ok(dArch[1] && !dArch[2], 'derate: shedding the archive vault is wrong');
  ok(dTrip[1] && !dTrip[2], 'derate: nothing shed, G1 trips');
  // badge desk: the request matches the lists or it does not; the tab shows both
  ok(
    await p.evaluate(() => {
      siteTab = 'badge';
      siteBadges.length = 0;
      const good = [],
        k0 = ST().ok,
        b0 = ST().bad;
      for (let i = 0; i < 12; i++) {
        const b = siteBadgeMake(),
          v = SITE_VISITORS.find(x => x[0] === b.name),
          st = SITE_STAFF.find(([w]) => holder(w) === b.name),
          match =
            b.kind === 'Temporary badge'
              ? st[1].includes(b.room)
              : !!v && holder(v[1]) === b.host && v[2] === b.room && v[3] === b.hours;
        good.push(match === b.ok);
      }
      siteDraw(true);
      const w = windows.get('site'),
        n = w.querySelectorAll('[data-sbadge]').length,
        b = siteBadges.find(x => !x.res);
      w.querySelector(`[data-sbadge="${b.id}"][data-yes="${b.ok ? 1 : ''}"]`).click();
      const c = siteBadges.find(x => !x.res && !x.ok);
      if (c) w.querySelector(`[data-sbadge="${c.id}"][data-yes="1"]`).click();
      siteBadges.length = 0;
      siteTab = 'plan';
      return good.every(Boolean) && n === 24 && ST().ok === k0 + 1 && ST().bad === b0 + (c ? 1 : 0);
    }),
    'badge desk: requests check against roster and bookings, graded'
  );
  // guided drills: a quiet board, a coach that points at each step, nothing counts, the board comes back
  const drills = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)),
      until = async f => {
        for (let i = 0; i < 30 && !f(); i++) await wait(100);
        return !!f();
      },
      q = s => windows.get('site').querySelector(s),
      tap = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true })),
      keep = siteAlarms.length,
      score = [ST().ok, ST().bad],
      out = {};
    siteTab = 'drill';
    siteDraw(true);
    out.list = document.querySelectorAll('.rd-drill').length === SITE_DRILLS.length;
    for (const x of SITE_DRILLS) {
      tap(q(`[data-sdrill="${x.id}"]`));
      out[x.id + 'Quiet'] = siteAlarms.length + siteBadges.length === 1;
      for (let n = 0; n < 12 && !siteDrill.end; n++) {
        if (!(await until(() => q('.rd-hl') || siteDrill.end))) break;
        const el = q('.rd-hl');
        if (!el) continue;
        if (el.matches('[data-swho]')) {
          el.value = siteDrill.t.clip.who;
          tap(q(`[data-sname="${siteDrill.t.id}"]`));
        } else tap(el);
        await wait(600);
      }
      out[x.id] = await until(() => ST().drills?.includes(x.id));
      tap(q('[data-sdrill-end]'));
    }
    // a wrong move offers a retry
    tap(q('[data-sdrill="held"]'));
    tap(q(`[data-sact="log"][data-sal="${siteDrill.t.id}"]`));
    out.retry = await until(() => q('.rd-coach.bad [data-sdrill="held"]'));
    tap(q('[data-sdrill-end]'));
    out.counted = ST().ok !== score[0] || ST().bad !== score[1];
    out.back = !siteDrill && siteAlarms.length === keep && siteTab === 'drill' && !Object.keys(ST().brk).length;
    siteTab = 'plan';
    return out;
  });
  const drillsOk =
    drills.list &&
    ['held', 'tailgate', 'shed', 'badge'].every(k => drills[k] && drills[k + 'Quiet']) &&
    drills.retry &&
    !drills.counted &&
    drills.back;
  if (!drillsOk) console.log(JSON.stringify(drills));
  ok(drillsOk, 'drills: each runs to done on its own board, a wrong move offers a retry, nothing counts');
  // handing back shows the end-of-shift report; a clean shift and a clean badge desk earn medals
  ok(
    await p.evaluate(() => {
      const q = s => windows.get('site').querySelector(s),
        tap = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      ST().on = true;
      ST().feats = {};
      ST().w = {
        at: Date.now() - 600000,
        calls: [...Array(8).fill({ k: 'held', ok: true }), { k: 'badge', ok: false }, { k: 'derate', ok: false }]
      };
      siteDraw(true);
      tap(q('[data-sdesk]'));
      const rep =
        !ST().on &&
        q('.rd-grade')?.textContent === 'B' &&
        q('.rd-report').querySelectorAll('li').length === 2 &&
        !ST().w &&
        !ST().feats.clean;
      siteFeats({ calls: [...Array(9).fill({ k: 'held', ok: true }), ...Array(5).fill({ k: 'badge', ok: true })] });
      const got = MEDALS.filter(m => ['siteclean', 'sitedesk'].includes(m.id)).every(m => m.got());
      tap(q('.rd-report [data-sdesk]'));
      const again = ST().on && !siteReport && !!ST().w && !q('.rd-report');
      ST().feats = {};
      return rep && got && again;
    }),
    'hand-back: end-of-shift report with grade and tips; site medals'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
