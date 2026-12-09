// Suspension and debrief, contact reports, escorts, read-outs.
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const mob = w < 700;
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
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
  const ts = await p.evaluate(() => data.find(f => marking(f).lv === 'TS' && !escortRecs.includes(f.id)).id);
  // contact report: a call from op-47-8 must be reported; overdue is an infraction
  await p.evaluate(() => incoming({ id: 't-478', who: 'op478', lines: [['them', 'We heard you.']], vm: 'x' }));
  const due = await p.evaluate(() => progress.contacts[0]?.st === 'due');
  await p.evaluate(() => {
    decline();
    progress.contacts[0].at -= 11 * 60000;
  });
  await p.waitForTimeout(2500);
  const late = await p.evaluate(
    () => progress.contacts[0].st === 'late' && /Unreported contact/.test(progress.infractions[0].what)
  );
  await p.evaluate(() => {
    openApp('security');
    secTab = 'reports';
    refreshApp('security');
  });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.window[data-id="security"] [data-crep]').click());
  ok(
    due && late && (await p.evaluate(() => progress.contacts[0].st === 'filed' && progress.contacts[0].late)),
    'contact report'
  );
  // suspension at three infractions
  await p.evaluate(() => {
    while (progress.infractions.length < 3) progress.infractions.unshift({ at: '00:00Z', what: 'test' });
    logAccess('PRINT', 'AR-061');
    logAccess('COPY', 'AR-061');
  });
  await p.evaluate(id => runFile(id), ts);
  await p.waitForTimeout(1300);
  ok(
    await p.evaluate(
      id =>
        suspended() &&
        !windows.get('file:' + id) &&
        secTab === 'debrief' &&
        /SUSPENDED/.test(document.querySelector('#tbClr').textContent) &&
        eligibility('LANTERN')[0] === 'frozen',
      ts
    ),
    'suspended'
  );
  // every other way in is shut too: the terminal and notification links call openFile directly
  await p.evaluate(id => (openFile(id), alertOpen('file:' + id)), ts);
  ok(await p.evaluate(id => !windows.get('file:' + id), ts), 'suspended: no side door');
  // a lie fails the debrief; the truth passes it
  await p.evaluate(() => {
    debrief.qs.forEach((q, i) => (debrief.ans[i] = q.yes ? 1 : 0));
    finishDebrief();
  });
  const failed = await p.evaluate(() => suspended() && progress.debriefFail > 0);
  await p.evaluate(() => {
    progress.debriefFail = 0;
    debrief = null;
    refreshApp('security');
  });
  await p.waitForTimeout(200);
  await p.evaluate(() => {
    debrief.qs.forEach((q, i) => document.querySelector(`[data-dbq="${i}"][data-dba="${q.yes ? 0 : 1}"]`).click());
    document.querySelector('[data-sec="debrief"]').click();
  });
  await p.evaluate(id => runFile(id), ts);
  await p.waitForTimeout(500);
  ok(failed && (await p.evaluate(id => !suspended() && !!windows.get('file:' + id), ts)), 'debrief');
  // six infractions crossed two thresholds: one passed debrief clears both
  const twice = await p.evaluate(() => {
    const keep = [progress.infractions, progress.debriefs];
    progress.infractions = Array.from({ length: 6 }, () => ({ at: '00:00Z', what: 'test' }));
    progress.debriefs = 0;
    debrief = null;
    debriefHtml();
    debrief.qs.forEach((q, i) => (debrief.ans[i] = q.yes ? 0 : 1));
    finishDebrief();
    const r = !suspended();
    [progress.infractions, progress.debriefs] = keep;
    return r;
  });
  ok(twice, 'one debrief clears six infractions');
  // escort
  await p.evaluate(() => runFile('INC-022'));
  const refused = await p.evaluate(() => !windows.get('file:INC-022') && secTab === 'escort');
  await p.evaluate(() => {
    bookEscort('voss');
    progress.escorts[0].from = Date.now() - 1;
  });
  await p.waitForTimeout(2300);
  await p.evaluate(() => runFile('INC-022'));
  await p.waitForTimeout(500);
  const open = await p.evaluate(() => !!windows.get('file:INC-022'));
  await p.evaluate(() => (progress.escorts[0].to = Date.now() - 1));
  await p.waitForTimeout(2300);
  ok(refused && open && (await p.evaluate(() => !windows.get('file:INC-022'))), 'escort');
  // read-in cap and read-out
  await p.evaluate(() => {
    progress.briefed = ['NIGHTGLASS', 'BLUEBOOK', 'GATEWAY', 'JANUS', 'CROWN'];
    startBrief('LANTERN');
  });
  const capped = await p.evaluate(() => secBrief === null);
  await p.evaluate(() => {
    secTab = 'comps';
    refreshApp('security');
    document.querySelector('[data-readout="GATEWAY"]').click();
  });
  await p.waitForTimeout(200);
  await p.evaluate(() => {
    const f = document.querySelector('.sec-out');
    f.querySelector('input').value = 'A-7742-06';
    f.requestSubmit();
  });
  ok(
    capped && (await p.evaluate(() => !progress.briefed.includes('GATEWAY') && progress.briefed.length === 4)),
    'read-out'
  );
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
