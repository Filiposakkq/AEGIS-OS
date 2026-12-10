// Endings that remember (Batch I): mentor farewells and references after the switch-off.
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
  // the whole story done: every station qualified, the confront choice, mentors at different trust
  await p.evaluate(() => {
    progress.rank = 4;
    progress.open = sealed.map(s => s.id);
    progress.spy = 'confront';
    DUTY_DESKS.forEach(k => (Q(k).done = true));
    progress.trust = { kade: 4, varga: 0, petrov: -3, sato: 3 };
    ACTS.forEach(a => (ACT().done[a.id] = true));
    Object.assign(ACT(), { dive: 'held', t0: Date.now() - 600000 });
    progress.endAt = Date.now() - 200000; // the switch-off was over three minutes ago
  });
  await p.waitForTimeout(6000);
  ok(
    await p.evaluate(() => {
      const r = progress.refs || {},
        mail = m => progress.reviews.find(x => x.key === 'bye-' + m),
        box = inbox().map(x => x.key);
      return (
        r.kade === 'warm' &&
        r.varga === 'signed' &&
        r.petrov === 'refused' &&
        r.sato === 'warm' &&
        Object.keys(r).length === 4 &&
        /patch off my jacket/.test(mail('kade').body) &&
        /Reference: not signed/.test(mail('petrov').body) &&
        mail('petrov').desk === QUALS.cmd.desk &&
        ['kade', 'varga', 'petrov', 'sato'].every(m => box.includes('bye-' + m))
      );
    }),
    'I1: each mentor writes once after the switch-off; trust decides warm, signed or refused'
  );
  ok(
    await p.evaluate(() => {
      medalTick();
      const m = progress.medals;
      return m.includes('patch') && m.includes('watch') && !m.includes('roster') && !m.includes('rule');
    }),
    'I1: a warm farewell leaves that mentor’s keepsake on the desk'
  );
  ok(
    await p.evaluate(() => {
      const leg = res => ({ app: 'site', name: 'x', ask: 'x', res }),
        say = id => storyMessages.find(s => s.id === id).msg()[3],
        keep = progress.incs;
      progress.incs = [{ kind: 'final', legs: [true, true, false, false, false].map(leg) }];
      const messy = say('fin-proved').includes(FIN_WEAK) && say('fin-unproved').endsWith(FIN_WEAK + ' — H. Arendt');
      progress.incs = [{ kind: 'final', legs: [true, true, true, true, false].map(leg) }];
      const tidy = !say('fin-proved').includes(FIN_WEAK);
      progress.incs = keep;
      return messy && tidy;
    }),
    'I2: a switch-off graded C or lower weakens Arendt’s report; a B does not'
  );
  // one month later: three minutes after the farewells
  await p.evaluate(() => {
    progress.endAt = Date.now() - 400000;
    progress.got.push('fin-proved');
  });
  await p.waitForTimeout(6000);
  ok(
    await p.evaluate(() => {
      const m = inbox().find(x => x.key === 'end-month');
      return (
        !!m &&
        m.subject === 'One month later' &&
        m.body.includes(EPI.spy.confront) &&
        m.body.includes(EPI.dive.held) &&
        m.body.includes(EPI.ig[0][0]) &&
        /3 of 4 signed\. A\. Petrov would not sign\./.test(m.body) &&
        m.body.endsWith(EPI.end)
      );
    }),
    'I3: one month later is put together from the choice, the dive, the report and the references'
  );
  // half a minute after the epilogue the final report card opens once; the career record and Mission Control link to it
  await p.evaluate(() => (progress.endAt = Date.now() - 400000));
  await p.waitForTimeout(6000);
  ok(
    await p.evaluate(() => {
      const t = document.querySelector('.window[data-id="final"]')?.textContent || '';
      return (
        progress.finalSeen &&
        /FINAL REPORT/.test(t) &&
        /Reference: A\. PetrovNot signed: missing/.test(t) &&
        /Reference: O\. KadeSigned, with a personal note/.test(t) &&
        /PetrovConfront her/.test(t) &&
        /Module CSKATE-4 held outside/.test(t) &&
        /Independent Review reportAccepted/.test(t) &&
        /data-final/.test(careerHtml())
      );
    }),
    'I4: the final report card opens after the epilogue, with references, choices and the report'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-final-report.png' });
  ok(
    await p.evaluate(() => {
      closeWindow(windows.get('final'));
      openApp('mission');
      document.querySelector('.window[data-id="mission"] [data-final]')?.click();
      return !!document.querySelector('.window[data-id="final"]');
    }),
    'I4: Mission Control reopens the final report'
  );
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
})();
