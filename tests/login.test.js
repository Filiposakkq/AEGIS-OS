const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h, out = __dirname + '/out'] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.addInitScript(() => localStorage.setItem('aegis-induct', 'skip'));
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url);
  await p.waitForTimeout(2600);
  const o = {};
  const mob = +w < 700;
  o.step0 = await p.evaluate(() => [
    document.querySelector('#lockscreen').dataset.auth,
    getComputedStyle(document.querySelector('#lockscreen')).display
  ]);
  if (out) await p.screenshot({ path: `${out}/${mob ? 'm' : 'd'}-login1.png` });
  await p.click('#authGo');
  o.badName = await p.evaluate(() => [authStep, !!document.querySelector('.auth-err')]);
  await p.fill('#enrolName', 'Novak');
  await p.press('#enrolName', 'Enter');
  o.consent = await p.evaluate(() => authStep === 'consent' && localStorage.getItem('aegis-operator') === 'Novak');
  await p.click('#authGo');
  await p.click('#authCard');
  await p.waitForTimeout(700);
  o.step1 = await p.evaluate(() => document.querySelector('#lockscreen').dataset.auth);
  if (mob) {
    for (const k of '12') await p.click(`[data-key="${k}"]`);
  } else {
    await p.fill('#loginPass', '12');
    await p.press('#loginPass', 'Enter');
  }
  o.badPin = await p.evaluate(() => [
    document.querySelector('#lockscreen').dataset.auth,
    document.querySelector('.auth-err')?.textContent || ''
  ]);
  if (mob) {
    for (const k of '4821') await p.click(`[data-key="${k}"]`);
    await p.waitForTimeout(400);
  } else {
    await p.fill('#loginPass', '4821');
    await p.press('#loginPass', 'Enter');
  }
  await p.waitForTimeout(300);
  o.step2 = await p.evaluate(() => document.querySelector('#lockscreen').dataset.auth);
  if (out) await p.screenshot({ path: `${out}/${mob ? 'm' : 'd'}-login3.png` });
  const typeCode = async c => {
    if (mob) {
      for (const k of c) await p.click(`[data-key="${k}"]`);
      await p.waitForTimeout(400);
    } else {
      await p.fill('#loginPass', c);
      await p.press('#loginPass', 'Enter');
    }
    await p.waitForTimeout(300);
  };
  await typeCode('000000');
  o.badCode = await p.evaluate(() => [
    document.querySelector('#lockscreen').dataset.auth,
    document.querySelector('.auth-err')?.textContent || ''
  ]);
  await typeCode(await p.evaluate(() => tokenCode()));
  o.scan = await p.evaluate(() => authStep);
  await p.evaluate(() => document.getElementById('authScan').click());
  await p.waitForTimeout(1300);
  o.done = await p.evaluate(() => [
    document.querySelector('#lockscreen').dataset.auth,
    getComputedStyle(document.querySelector('#lockscreen')).display,
    progress.access[0]?.o
  ]);
  // relock: PIN only
  await p.evaluate(() => {
    document.querySelector('#lockscreen').style.display = 'grid';
  });
  if (mob) {
    for (const k of '1111') await p.click(`[data-key="${k}"]`);
    await p.waitForTimeout(500);
  } else {
    await p.fill('#loginPass', 'anything');
    await p.press('#loginPass', 'Enter');
    await p.waitForTimeout(300);
  }
  o.relock = await p.evaluate(() => getComputedStyle(document.querySelector('#lockscreen')).display);
  // two-person + brief/cables
  o.unlock = await p.evaluate(() => (unlockSealed('0x00'), tpiApprove('')).split('\n').slice(0, 3));
  o.approve = await p.evaluate(() => progress.access.find(e => e.a === 'APPROVE')?.u);
  await p.evaluate(() => openApp('brief'));
  await p.waitForTimeout(400);
  o.brief = await p.evaluate(() => windows.get('brief').querySelectorAll('.brief-item').length);
  if (out) await p.screenshot({ path: `${out}/${mob ? 'm' : 'd'}-brief.png` });
  await p.evaluate(() => {
    briefTab = 'cables';
    refreshApp('brief');
  });
  await p.evaluate(() => document.querySelector('[data-cable]').click());
  await p.waitForTimeout(300);
  o.cables = await p.evaluate(() => [
    progress.cables.length,
    unreadCables(),
    !!windows.get('brief').querySelector('pre.cable')
  ]);
  await p.evaluate(() => {
    nextCable = 0;
    cableTick();
  });
  await p.waitForTimeout(200);
  o.story = await p.evaluate(() => progress.cables[0].id);
  if (out) await p.screenshot({ path: `${out}/${mob ? 'm' : 'd'}-cables.png` });
  o.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  o.errs = errs;
  console.log(JSON.stringify(o));
  await b.close();
})();
