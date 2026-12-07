const { chromium } = require('playwright');
(async () => {
  const [url, w, h, dir] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5] || __dirname + '/out'];
  const mob = w < 700;
  const t = mob ? 'm' : 'd';
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    (localStorage.setItem('aegis-guide-hint', '1'), localStorage.setItem('aegis-induct', 'skip'));
  });
  await p.goto(url);
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    if (isPhone()) for (const k of '1234') document.querySelector(`[data-key="${k}"]`).click();
    else {
      document.querySelector('#loginPass').value = 'x';
      document.querySelector('#unlockScreen').click();
    }
  });
  await p.waitForTimeout(900);
  const out = {};
  out.start = await p.evaluate(() => [
    readInRules().join(','),
    eligibility('NIGHTGLASS')[0],
    eligibility('GATEWAY')[0],
    eligibility('JANUS')[0],
    eligibility('LANTERN')[0]
  ]);
  // record with NIGHTGLASS shows get-read-in button
  await p.evaluate(() => openFile('AN-014'));
  await p.waitForTimeout(400);
  out.withheld = await p.evaluate(
    () => !!document.querySelector('.window[data-id="file:AN-014"] [data-getread="NIGHTGLASS"]')
  );
  await p.evaluate(() => document.querySelector('.window[data-id="file:AN-014"] [data-getread="NIGHTGLASS"]').click());
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${dir}/${t}-sec-brief.png` });
  await p.click('[data-sec="toquiz"]');
  await p.waitForTimeout(200);
  // answer one wrong then all right
  await p.evaluate(() => {
    const q = secBrief.qs[0];
    const wrong = q.order.find(o => o !== q.ok);
    document.querySelector(`[data-secq="0"][data-opt="${wrong}"]`).click();
  });
  await p.waitForTimeout(200);
  out.wrongShown = await p.evaluate(() => !!document.querySelector('.sec-opts button.wrong'));
  for (let i = 0; i < 3; i++) {
    await p.evaluate(i => document.querySelector(`[data-secq="${i}"][data-opt="${secBrief.qs[i].ok}"]`).click(), i);
    await p.waitForTimeout(120);
  }
  await p.screenshot({ path: `${dir}/${t}-sec-quiz.png` });
  await p.click('[data-sec="tosign"]');
  await p.waitForTimeout(200);
  await p.fill('.sec-sign input', 'wrong');
  await p.press('.sec-sign input', 'Enter');
  await p.waitForTimeout(200);
  out.notYet = await p.evaluate(() => isReadIn('NIGHTGLASS'));
  await p.screenshot({ path: `${dir}/${t}-sec-sign.png` });
  await p.fill('.sec-sign input', 'a-7742-06');
  await p.press('.sec-sign input', 'Enter');
  await p.waitForTimeout(300);
  out.readIn = await p.evaluate(() => [
    isReadIn('NIGHTGLASS'),
    !document.querySelector('.window[data-id="file:AN-014"] [data-action="decrypt"][data-locked]'),
    progress.access.some(e => e.a === 'READ-IN')
  ]);
  // request CROWN with 2 CROWN records read
  await p.evaluate(() => {
    for (const id of ['BP-002', 'MR-010', 'OS-052']) openFile(id);
  });
  await p.waitForTimeout(300);
  await p.evaluate(() => openRequest('CROWN'));
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    for (const id of ['BP-002', 'OS-052']) document.querySelector(`[data-reqf="${id}"]`).click();
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${dir}/${t}-sec-req.png` });
  await p.click('[data-sec="submit"]');
  await p.waitForTimeout(200);
  await p.evaluate(() => {
    progress.requests[0].at -= 20000;
    progress.requests[0].due = Date.now();
  });
  await p.waitForTimeout(3500);
  await p.evaluate(() => requestTick());
  await p.waitForTimeout(300);
  out.deny = await p.evaluate(() => [progress.requests[0].state, progress.requests[0].note]);
  await p.evaluate(() => {
    openRequest('CROWN');
    secReq.recs = ['BP-002', 'MR-010'];
    submitRequest();
    progress.requests[0].at -= 20000;
    requestTick();
    progress.requests[0].due = Date.now();
    requestTick();
  });
  await p.waitForTimeout(300);
  out.approve = await p.evaluate(() => [progress.requests[0].state, progress.requests[0].by, eligibility('CROWN')[0]]);
  await p.evaluate(() => {
    secTab = 'reqs';
    refreshApp('security');
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${dir}/${t}-sec-reqs.png` });
  await p.evaluate(() => {
    secTab = 'comps';
    refreshApp('security');
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${dir}/${t}-sec-comps.png` });
  await p.evaluate(() => {
    secTab = 'card';
    refreshApp('security');
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${dir}/${t}-sec-card.png` });
  out.cui = await p.evaluate(() => [
    marking(findFile('MR-012')).banner,
    marking(findFile('SAT-019')).banner,
    marking(findFile('PC-208')).banner
  ]);
  out.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  out.errs = errs;
  console.log(JSON.stringify(out));
  await b.close();
})();
