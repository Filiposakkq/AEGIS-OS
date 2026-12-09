// Door log, tape deck, polygraph, case closure: run through each and check for errors.
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error') errs.push(m.text());
  });
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    (localStorage.setItem('aegis-guide-hint', '1'), localStorage.setItem('aegis-induct', 'skip'));
  });
  await p.goto(url);
  await p.waitForTimeout(1200);
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(800);
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  const click = async s => {
    await p.evaluate(s => {
      const e = document.querySelector(s);
      if (!e) throw new Error('missing ' + s);
      e.dispatchEvent(new MouseEvent('click', { bubbles: true })); // SVG door markers have no .click()
    }, s);
    await p.waitForTimeout(150);
  };
  // the VANTA-3 lamp (K17-HOUSEKEEPER-11) proves the room 4-11 closure answer
  ok(
    await p.evaluate(() => {
      const q = closureQs.find(q => q.id === 'q-room'),
        before = q.proof();
      TRIP().seen.push('lamp');
      const r = !before && q.proof();
      TRIP().seen.pop();
      return r;
    }),
    'field-trip lamp proves the room 4-11 answer'
  );
  // doors
  await p.evaluate(() => openApp('doors'));
  await p.waitForTimeout(300);
  ok((await p.locator('.dl-mk').count()) >= 8, 'door plan drawn');
  ok((await p.locator('[data-dlvl="4"][disabled]').count()) === 1, 'SL4 hidden at stage 0');
  await click('[data-door="D-02"]');
  ok(
    await p.evaluate(() =>
      [...document.querySelectorAll('.dl-table tr[data-drow]')].every(r => r.textContent.includes('D-02'))
    ),
    'door filter'
  );
  await click('[data-door="D-02"]');
  await click('[data-dview="odd"]');
  ok(await p.evaluate(() => document.querySelectorAll('.dl-table tr[data-drow]').length < 15), 'off-pattern filter');
  await p.evaluate(() =>
    [...document.querySelectorAll('.dl-table tr[data-drow]')].find(r => /04:41/.test(r.textContent)).click()
  );
  await p.waitForTimeout(150);
  await click('[data-dflag]');
  ok(await p.evaluate(() => progress.doorFlags.includes('a-voss')), 'Voss anomaly flagged');
  ok(await p.evaluate(() => doorLvl === 4 && !!document.querySelector('.dl-bp.lvl-4')), 'SL4 layer appears');
  await p.evaluate(() => {
    doorView = 'all';
    doorSel = '';
    doorRow = doorRows().find(r => r.who === 'petrov').k;
    refreshApp('doors');
  });
  await click('[data-dflag]');
  ok(await p.evaluate(() => progress.doorFlags.length === 1), 'normal swipe not flagged');
  // tapes
  await p.evaluate(() => openApp('tapes'));
  await p.waitForTimeout(300);
  ok((await p.locator('.td-reel').count()) === 4, 'four reels');
  ok((await p.locator('.td-reel.locked').count()) === 2, 'two reels locked at stage 0');
  await click('[data-tspeed="30"]');
  await p.evaluate(() => {
    tape.pos = 95;
  });
  await click('[data-tape="play"]');
  await p.waitForTimeout(1600);
  ok(await p.evaluate(() => progress.tapes.includes('r112a')), 'flat passage logged while playing');
  await click('[data-tape="play"]');
  await click('[data-tfilt="band"]');
  await p.evaluate(() => {
    tape.pos = 298;
  });
  await click('[data-tape="play"]');
  await p.waitForTimeout(1500);
  ok(await p.evaluate(() => progress.tapes.includes('r112b')), 'Morse passage logged with band filter');
  await p.evaluate(() => {
    tape.play = false;
    progress.open.push('0x00', '0x01');
    save();
  });
  await click('[data-reel="03-131"]');
  ok(await p.evaluate(() => tape.reel === '03-131'), 'final reel opens at stage 2');
  await click('[data-tfilt="notch"]');
  await click('[data-tape="dir"]');
  await p.evaluate(() => {
    tape.pos = 478;
  });
  await click('[data-tape="play"]');
  await p.waitForTimeout(1700);
  ok(await p.evaluate(() => progress.tapes.includes('r131h')), 'hidden reversed message found');
  ok(
    await p.evaluate(() => /four eleven/.test(document.querySelector('.td-side').textContent)),
    'hidden message in notes'
  );
  // checked in the same tick: the tape is still playing and would move on under load
  ok(
    await p.evaluate(() => {
      const v = document.querySelector('.td-scrub');
      v.value = 200;
      v.dispatchEvent(new Event('input', { bubbles: true }));
      return Math.abs(tape.pos - 200) < 2;
    }),
    'scrub moves tape'
  );
  // polygraph
  await p.evaluate(() => {
    tape.play = false;
    openApp('polygraph');
  });
  await p.waitForTimeout(300);
  await click('[data-pg="start"]');
  await p.waitForTimeout(2800);
  ok((await p.locator('.pg-trace polyline').count()) >= 3, 'trace drawn');
  for (let i = 0; i < 9; i++) {
    const done = await p.evaluate(() => !poly || poly.phase === 'done');
    if (done) break;
    await p.waitForFunction(() => poly && (poly.phase === 'q' || poly.phase === 'done'));
    await p.evaluate(() => {
      if (poly.phase !== 'q') return;
      const q = poly.qs[poly.i];
      polyAnswer(q.id === 'p-sl4' ? true : q.truth());
    });
    await p.waitForTimeout(1900);
  }
  await p.waitForTimeout(300);
  const res = await p.evaluate(() => progress.poly && progress.poly.res);
  ok(res === 'NDI' || res === 'DI', 'poly result ' + res);
  ok(await p.evaluate(() => /Full scope · today/.test(clearanceCard())), 'clearance card shows result');
  await p.evaluate(() => {
    progress.poly = { at: Date.now(), res: 'NDI', lies: 0, late: 0, adm: 0 };
  });
  ok(await p.evaluate(() => eligibility('GATEWAY')[0] === 'brief' || stage() >= 1), 'NDI opens GATEWAY briefing');
  await p.evaluate(() => {
    progress.poly = { at: Date.now(), res: 'DI', lies: 1, late: 0, adm: 0 };
  });
  ok(await p.evaluate(() => eligibility('CROWN')[0] === 'frozen'), 'DI freezes requests');
  await p.evaluate(() => {
    progress.poly.at = 0;
  });
  ok(await p.evaluate(() => eligibility('CROWN')[0] === 'request'), 'freeze lifts after retest window');
  // closure
  await p.evaluate(() => openApp('closure'));
  await p.waitForTimeout(300);
  ok((await p.locator('.cc-q').count()) === 8, 'closure questions');
  await p.evaluate(() => {
    for (const q of closureQs) {
      const b = document.querySelector(`[data-cca="${q.id}"][data-v="0"]`);
      b.click();
    }
    document.querySelector('[data-ccr="hold"]').click();
  });
  await p.waitForTimeout(200);
  await click('[data-cc="file"]');
  ok((await p.locator('.cc-memo').count()) === 1, 'memo filed');
  const g = await p.evaluate(() => closureScore(progress.closure.a));
  console.log('grade', g.grade, g.pct + '%', g.pts + '/' + g.max);
  ok(
    await p.evaluate(() => {
      openApp('casefile');
      return /Memo filed/.test(document.querySelector('[data-id="casefile"]').textContent);
    }),
    'case file shows closure'
  );
  await click('[data-cc="revise"]');
  ok((await p.locator('.cc-q').count()) === 8, 'revise reopens form');
  ok(errs.length === 0, 'no errors ' + errs.join(' | '));
  await b.close();
})();
