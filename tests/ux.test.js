// Quieter alerts, Tidy windows, Go hides the others, medals share one card, quick sign-in.
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('aegis-operator', 'Novak');
    localStorage.setItem('aegis-signed', '1');
    (localStorage.setItem('aegis-guide-hint', '1'), localStorage.setItem('aegis-induct', 'skip'));
  });
  await p.goto(url);
  await p.waitForTimeout(1200);
  let fail = 0;
  const ok = (c, m) => (c ? console.log('ok   ' + m) : (fail++, console.log('FAIL ' + m)));
  // quick sign-in: consent, card, print
  await p.click('#authQuick');
  await p.click('#authCard');
  await p.waitForTimeout(900);
  const atScan = await p.evaluate(() => authStep === 'scan');
  await p.focus('#authScan');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(1500);
  ok(atScan && (await p.evaluate(() => !isLocked())), 'quick sign-in skips PIN and token');
  // quiet alerts
  const quiet = await p.evaluate(() => {
    document.querySelectorAll('#alertfeed > *').forEach(n => n.remove());
    pushAlert('SITE CONTROL', 'AL-9999: Test alarm.');
    const none = !document.querySelector('#alertfeed .mini-alert');
    pushAlert('SITE CONTROL', 'Room 4-11 is dark.');
    const story = !!document.querySelector('#alertfeed .mini-alert');
    settings.alerts = 'off';
    document.querySelectorAll('#alertfeed > *').forEach(n => n.remove());
    pushAlert('REVIEW', 'Anything.');
    const dnd = !document.querySelector('#alertfeed .mini-alert');
    settings.alerts = 'quiet';
    return none && story && dnd && notes.some(n => n.m === 'AL-9999: Test alarm.');
  });
  ok(quiet, 'routine station alarms and Do not disturb skip the pop-up but reach the bell');
  // medals at once share one card, and one Continue clears them
  const medals = await p.evaluate(async () => {
    document.getElementById('promo')?.remove();
    promoQ.length = 0;
    promote('medal', MEDALS[0]);
    promote('medal', MEDALS[1]);
    promote('medal', MEDALS[2]);
    const one =
      document.querySelectorAll('#promo').length === 1 && /3 NEW/.test(document.getElementById('promo').textContent);
    document.querySelector('[data-promo="ok"]').click();
    await new Promise(r => setTimeout(r, 600));
    return one && !promoQ.length && !document.getElementById('promo');
  });
  ok(medals, 'three medals, one card');
  // tidy and Go
  if (w > 700) {
    const tidy = await p.evaluate(() => {
      ['radar', 'archive', 'mission'].forEach(openApp);
      tidyWindows();
      const r = ['radar', 'archive', 'mission'].map(k => windows.get(k).getBoundingClientRect());
      const apart = r.every((a, i) =>
        r.every(
          (c, j) =>
            i === j || a.right <= c.left + 5 || c.right <= a.left + 5 || a.bottom <= c.top + 5 || c.bottom <= a.top + 5
        )
      );
      focusOnly('radar');
      return (
        apart && !windows.get('radar').classList.contains('min') && windows.get('archive').classList.contains('min')
      );
    });
    ok(tidy, 'Tidy lays windows side by side; Go hides the others');
  }
  // a message written on delivery follows the Petrov choice; Mission Control redraws when an act step is done
  const story = await p.evaluate(async () => {
    const s = storyMessages.find(m => m.id === 'act-inquiry');
    progress.spy = 'expose';
    const detained = /detained/.test(s.msg()[3]);
    progress.spy = undefined;
    const before = /Petrov will check you out/.test(s.msg()[3]);
    progress.open = ['0x00'];
    openApp('mission');
    await new Promise(r => setTimeout(r, 1300));
    const cur = () => document.querySelector('.winbox.act li.cur b')?.textContent;
    const a = cur();
    Q('air').done = true;
    await new Promise(r => setTimeout(r, 1300));
    return detained && before && a === 'Qualify on Air Watch' && cur() !== a;
  });
  ok(story, 'messages follow the Petrov choice; Mission Control shows the current act step');
  // with Petrov detained, nobody quotes her as mentor, countersigner or night lead
  const gone = await p.evaluate(() => {
    progress.spy = 'expose';
    spyApply();
    spyRipple();
    const m = storyMessages.find(x => x.id === 's-cmd-issued').msg()[3];
    return QUALS.cmd.mentor === 'quill' && /Quill/.test(m) && !/Petrov/.test(m + nightLead() + cmdCardHtml());
  });
  ok(gone, 'Petrov detained: Quill mentors Site Command, Voss leads the night');
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close();
  process.exit(fail ? 1 : 0);
})();
