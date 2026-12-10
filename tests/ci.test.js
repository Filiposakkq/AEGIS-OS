// Hypothesis matrix, staff examinations, reinvestigation, CI file, need to know, two-person integrity.
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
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
  // matrix: mark every found cell as the Review would, send it
  await p.evaluate(() => {
    progress.open.push('0x00', '0x01');
    progress.typed['INC-034'] = 'sl4';
    progress.syncGhost = true;
    openApp('ach');
    for (const e of achFound())
      achHyps.forEach(([h], i) => {
        const want = e.key[i];
        while (((progress.ach[e.id] || {})[h] || '') !== want)
          document.querySelector(`.window[data-id="ach"] [data-ach="${e.id}:${h}"]`).click();
      });
    document.querySelector('.window[data-id="ach"] [data-ach="submit"]').click();
  });
  ok(await p.evaluate(() => progress.achDone && progress.access[0].a === 'FINDING'), 'hypothesis matrix');
  // staff exam: Petrov lies about her carbons
  await p.evaluate(() => {
    openApp('polygraph');
    document.querySelector('[data-pgmode="staff"]').click();
    document.querySelector('[data-exsel="petrov"]').click();
    document.querySelector('[data-ex="1:D"]').click();
    document.querySelector('[data-ex="2:D"]').click();
  });
  ok(
    await p.evaluate(
      () =>
        !!document.querySelector('.ex-q.ok') &&
        !!document.querySelector('.ex-q.bad') &&
        progress.staffEx.petrov[1] === 'D'
    ),
    'staff examination'
  );
  // reinvestigation: a wrong answer sends the form back once (marked, with the record shown, no infraction);
  // signing it wrong again is the infraction
  await p.evaluate(() => {
    progress.reinv.at = 0;
    secTab = 'card';
    openApp('security');
  });
  await p.waitForTimeout(300);
  const fill = () =>
    p.evaluate(() => {
      const f = document.querySelector('.reinv-form');
      for (const q of reinvQs)
        f.elements[q.id].value = q.num ? String(q.truth() + (q.id === 'r-inf' ? 1 : 0)) : q.truth() ? '1' : '0';
      const n = progress.infractions.length;
      f.querySelector('.action').click();
      return n;
    });
  const n0 = await fill();
  ok(
    await p.evaluate(
      n =>
        progress.infractions.length === n &&
        reinvDue() &&
        !!document.querySelector('.reinv-form label.bad') &&
        !!document.querySelector('.reinv-rec[open] p') &&
        document.querySelector('.reinv-form [name="r-inf"]').value !== '',
      n0
    ),
    'reinvestigation returned'
  );
  const n = await fill();
  ok(
    await p.evaluate(
      n => progress.infractions.length === n + 1 && progress.reinv.wrong[0] === 'r-inf' && !reinvDue(),
      n
    ),
    'reinvestigation'
  );
  ok(
    await p.evaluate(() => ciScore() >= 12 && /False statements/.test(document.querySelector('.ci-file').textContent)),
    'CI file'
  );
  // need to know: Ward is not read in to NIGHTGLASS; Kade is read in to TK
  const ntk = await p.evaluate(() => {
    ntkAsk(0);
    const card = !!document.querySelector('#ntkCard');
    document.querySelector('[data-ntk="decline"]').click();
    const good = progress.ntk.ok === 1 && !document.querySelector('#ntkCard');
    ntkAsk(1);
    document.querySelector('[data-ntk="answer"]').click();
    ntkAsk(6);
    const n = progress.infractions.length;
    document.querySelector('[data-ntk="answer"]').click();
    return card && good && progress.ntk.ok === 2 && progress.ntk.bad === 1 && progress.infractions.length === n + 1;
  });
  ok(ntk, 'need to know');
  // two-person integrity: an off-site approver is refused, an eligible one restores the record
  const tpi = await p.evaluate(() => {
    nightShift = () => false;
    progress.open = progress.open.filter(id => id !== '0x00');
    delete progress.tpi['0x00'];
    const ask = unlockSealed('0x00'),
      far = tpiApprove('sato'),
      done = tpiApprove('op478');
    return (
      /TWO-PERSON/.test(ask) &&
      /not on site/.test(far) &&
      isOpen('0x00') &&
      progress.tpi['0x00'] === 'op478' &&
      /ACCESS GRANTED/.test(done)
    );
  });
  ok(tpi, 'two-person integrity');
  // the approver asks one question about the record before signing; a wrong answer means a wait
  const quiz = await p.evaluate(() => {
    ACT().done.watch = true;
    progress.open = progress.open.filter(id => !['0x01', '0x02', '0x03'].includes(id));
    delete progress.tpi['0x01'];
    const pick = () => tpiPeople().find(x => x.id !== 'op478' && !tpiWhy(x, 'NIGHTGLASS') && tpiAwake(x.id))?.id;
    const gate = unlockSealed('0x01', 'lantern'),
      who = pick();
    if (!who || !tpiPending) return 'no approval asked: ' + who + ' ' + gate;
    const ask = tpiApprove(who),
      no = tpiAnswer('1'),
      again = tpiApprove(who);
    (progress.tpiNo ||= {})['0x01'] = 0;
    tpiApprove(who);
    const yes = tpiAnswer('2');
    return (
      (/Before I sign/.test(ask) &&
        /not signing/.test(no) &&
        /will not sign for/.test(again) &&
        /GRANTED/.test(yes) &&
        isOpen('0x01')) ||
      [ask, no, again, yes].join(' | ')
    );
  });
  ok(quiz === true, 'two-person approver asks about the record ' + (quiz === true ? '' : quiz));
  await p.screenshot({ path: `tests/out/ci-${mob ? 'm' : 'd'}.png` });
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
