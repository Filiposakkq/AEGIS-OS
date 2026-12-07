// Room 4-11 terminal, evidence on calls, night shift, redaction desk, chatter fix.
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
  // 4-11 terminal
  await p.evaluate(() => openApp('sl4'));
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(
      () =>
        /No route to host/.test(document.querySelector('[data-id="sl4"] pre').textContent) &&
        document.querySelector('[data-id="sl4"] input').disabled
    ),
    '4-11 closed at stage 0'
  );
  await p.evaluate(() => {
    progress.open.push('0x00', '0x01');
    progress.theories.push('t-room');
    closeWindow(windows.get('sl4'));
    openApp('terminal');
  });
  await p.waitForTimeout(400);
  await p.evaluate(() => {
    const w = windows.get('terminal'),
      i = w.querySelector('input');
    i.value = 'ssh k17-sl4-11';
    w.querySelector('form').requestSubmit();
  });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!windows.get('sl4')), 'ssh opens 4-11');
  await p.evaluate(() => {
    const w = windows.get('sl4'),
      i = w.querySelector('input');
    i.value = 'for';
    i.dispatchEvent(new Event('input', { bubbles: true }));
  });
  ok(
    await p.evaluate(() => /already answered/.test(document.querySelector('.sl4-ghost').textContent)),
    'answers before you finish'
  );
  await p.evaluate(() => {
    const w = windows.get('sl4'),
      i = w.querySelector('input');
    i.value = 'ask what do you want';
    w.querySelector('form').requestSubmit();
  });
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(() => /\+660\] To be listened to/.test(document.querySelector('[data-id="sl4"] pre').textContent)),
    'JANUS answers, 660 s ahead'
  );
  // evidence on a call
  await p.evaluate(() => {
    progress.doorFlags.push('a-voss');
    speechSynthesis.speak = () => {};
    dial('voss');
  });
  await p.waitForSelector('[data-confront="v-0441"]', { timeout: 30000 });
  ok(true, 'evidence button offered after Voss speaks');
  await p.evaluate(() => document.querySelector('[data-confront="v-0441"]').click());
  await p.waitForTimeout(300);
  ok(
    await p.evaluate(() => progress.statements.includes('v-0441') && call.lines.some(l => /car park/.test(l[1]))),
    'statement taken'
  );
  await p.waitForFunction(() => !call, { timeout: 40000 });
  ok(true, 'call ends after the statement');
  ok(
    await p.evaluate(() => {
      openApp('casefile');
      return /car park/.test(document.querySelector('[data-id="casefile"]').textContent);
    }),
    'statement in Case File'
  );
  // night shift
  await p.evaluate(() => {
    nightShift = () => true;
    shiftCheck();
  });
  ok(
    await p.evaluate(
      () =>
        document.body.classList.contains('night') &&
        /NIGHT SHIFT/.test(document.querySelector('.brand-sub').textContent)
    ),
    'night shift on'
  );
  ok(
    await p.evaluate(() => {
      for (let i = 0; i < 40; i++) chatter();
      const night = new Set(simChatter.filter(c => c[4] === 'night').map(c => c[2]));
      return sim.chat.some(c => night.has(c.text));
    }),
    'night chatter appears'
  );
  ok(
    await p.evaluate(() => {
      nightShift = () => false;
      const n = sim.chat.length;
      sim.chat.length = 0;
      for (let i = 0; i < 40; i++) chatter();
      const night = new Set(simChatter.filter(c => c[4] === 'night').map(c => c[2]));
      return !sim.chat.some(c => night.has(c.text));
    }),
    'no night chatter by day'
  );
  ok(
    await p.evaluate(() => {
      const st = simChatter
        .map((c, i) => [c, i])
        .filter(([c]) => c[3] > 0 && c[3] <= stage() && c[4] !== 'night')
        .map(x => x[1]);
      return st.every(i => sim.used.has(i)) || st.length === 0;
    }),
    'story chatter lines play once each'
  );
  // redaction desk
  await p.evaluate(() => openApp('redact'));
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(() => {
      const s = relSegs(releases[0]);
      return (
        s.filter(x => x.k === 'x').length === 3 &&
        s.filter(x => x.k === 'e').length === 3 &&
        s
          .map(x => x.t)
          .join(' ')
          .includes('perimeter')
      );
    }),
    'segments parsed'
  );
  await p.evaluate(() => {
    relSegs(releases[0]).forEach((s, i) => {
      if (s.k === 'x') document.querySelector(`[data-rseg="${i}"]`).click();
    });
  });
  await p.waitForTimeout(100);
  await p.evaluate(() => document.querySelector('[data-relact="send"]').click());
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(() => {
      const d = progress.redactions['RL-01'];
      return d.under === 0 && d.over === 0;
    }),
    'clean release'
  );
  const inf0 = await p.evaluate(() => progress.infractions.length);
  await p.evaluate(() => {
    document.querySelector('[data-rel="RL-02"]').click();
  });
  await p.waitForTimeout(100);
  await p.evaluate(() => document.querySelector('[data-relact="send"]').click());
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(n => progress.redactions['RL-02'].under === 3 && progress.infractions.length === n + 1, inf0),
    'unredacted release is an infraction'
  );
  ok(
    await p.evaluate(() => closureScore({}).conduct.some(c => c[0] === 'Clean releases to the Review' && c[1] === 2)),
    'clean release counts in closure'
  );
  if (mob)
    ok(
      await p.evaluate(() => {
        let got = null;
        navigator.vibrate = x => {
          got = x;
          return true;
        };
        snd.morse('AW');
        return Array.isArray(got) && got.length === 1 + 2 * 5 && got[2] === 150;
      }),
      'Morse vibrates on a phone'
    );
  ok(errs.length === 0, 'no errors ' + errs.join(' | '));
  await b.close();
})();
