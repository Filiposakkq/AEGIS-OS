// Batch 7: the world between the desks (storm, blackout, your badge, the VANTA-3 field trip), desk suspension and
// mentor trust, medals, the career record, plain-words records, foldable app groups and folding app intros.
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
  ok(
    await p.evaluate(() => {
      progress.rank = 4;
      ['air', 'site', 'out'].forEach(k => (Q(k).done = true));
      stormStart(60000, false);
      return (
        stormOn() &&
        kesForecast()
          .slice(0, 3)
          .some(x => x > KES_SEA_MAX - 1) &&
        outOpen().some(t => t.kind === 'snow')
      );
    }),
    'a storm snows over the runway and builds the sea'
  );
  ok(
    await p.evaluate(async () => {
      openApp('imagery');
      mainsLoss('test');
      await new Promise(r => setTimeout(r, 1700));
      const dark = windows.get('imagery').classList.contains('dark');
      openApp('site');
      siteTab = 'power';
      refreshApp('site');
      document.querySelector('[data-id="site"] [data-g1="start"]').click();
      g1 = 'run';
      refreshApp('site');
      document.querySelector('[data-id="site"] [data-g1="close"]').click();
      return dark && !mainsOff && progress.mainsFixed;
    }),
    'a blackout darkens apps off the critical bus; G1 brings them back'
  );
  ok(
    await p.evaluate(async () => {
      Object.assign(Q('site'), { done: true, suspended: false });
      ST().on = false;
      mainsLoss('test');
      openApp('site'); // you come for the Power page: that does not take the station
      const off = !ST().on;
      mainsOff -= 121000;
      await new Promise(r => setTimeout(r, 1700));
      return off && !mainsOff;
    }),
    'qualified but off Site Control: opening it for Power keeps it off; the electricians restore mains'
  );
  ok(
    await p.evaluate(() => {
      mySwipe('D-03');
      const no = progress.access[0].o === 'D-03 REFUSED';
      mySwipe('D-01');
      return no && progress.access[0].o === 'D-01 GRANTED';
    }),
    'your own card: refused with a reason, granted where you belong'
  );
  ok(
    await p.evaluate(() => {
      openApp('out');
      outTab = 'trip';
      outSnow = 0;
      OT().af.snow = 0;
      wxEnd = 0;
      refreshApp('out');
      OT().on = RD().on = true;
      document.querySelector('[data-trip="go"]').click();
      const off = !OT().on && !RD().on;
      TRIP().at -= TRIP_FLY_MS + 1000;
      refreshApp('out');
      ['road', 'wall', 'lamp'].forEach(id => document.querySelector(`[data-trip="look:${id}"]`).click());
      medalTick();
      return (
        off &&
        TRIP().seen.length === 3 &&
        progress.medals.includes('field') &&
        !!document.querySelector('.trip-spot .ev-pin')
      );
    }),
    'the field trip: stations handed back, fly out, look at three places, earn Field Boots'
  );
  ok(
    await p.evaluate(() => {
      document.getElementById('promo')?.remove();
      promoQ.length = 0;
      const t0 = trustOf('kade');
      openApp('mission');
      RD().on = true;
      rdInfraction('a');
      const away = !RD().on; // missed while you were in another app: the watch is handed back
      ['b', 'c'].forEach(rdInfraction);
      return (
        away &&
        !Q('air').done &&
        Q('air').suspended &&
        dutyGrade() === 0 &&
        trustOf('kade') === t0 - 3 &&
        qualMode('air') === 'gate'
      );
    }),
    'a miss away from Air Watch hands it back; three infractions stand you down; the mentor trusts you less'
  );
  ok(
    await p.evaluate(() => {
      printCareer();
      const w = windows.get('career');
      openApp('mission');
      return (
        progress.prints[0].rec === 'CAREER' &&
        !!w &&
        document.querySelectorAll('[data-id="mission"] .md-item').length === MEDALS.length &&
        !!document.querySelector('.lk-rank, .badge-rank')
      );
    }),
    'career record printout; the desk shelf shows every medal'
  );
  ok(
    await p.evaluate(() => {
      for (let i = 0; i < 5; i++) pushAlert('T' + i, 'x');
      nextChip();
      const c = document.getElementById('nextChip');
      return (
        document.querySelector('.fold:not([open])') !== null &&
        c.textContent.includes('NEXT') &&
        document.querySelectorAll('#alertfeed .mini-alert').length <= 2
      );
    }),
    'calmer screen: one NEXT chip, two alerts at most, desk and ladders folded'
  );
  ok(
    await p.evaluate(() => {
      progress.infractions.length = 0; // the Air Watch strikes above would suspend you and gate the record
      openFile('SG-207');
      const f = document.querySelector('[data-id="file:SG-207"]');
      return (
        !!f.querySelector('.doc-why') &&
        !!f.querySelector('.fig-caps li') &&
        [...f.querySelectorAll('.rel-why')].every(e => e.textContent)
      );
    }),
    'records explain themselves: plain words, figure captions, why each link'
  );
  ok(
    await p.evaluate(() => {
      const hd = document.querySelector('.rail-h[data-group="CASEWORK"]');
      hd.click();
      const hidden = getComputedStyle(document.querySelector('.icons [data-shortcut="casefile"]')).display === 'none';
      hd.click();
      return hidden && getComputedStyle(document.querySelector('.icons [data-shortcut="casefile"]')).display !== 'none';
    }),
    'app groups fold and unfold'
  );
  ok(
    await p.evaluate(() => {
      pushAlert('NEW MESSAGE / [REVIEW]', 'Test');
      const a = [...document.querySelectorAll('[data-go]')].pop();
      a?.click();
      return a?.dataset.go === 'comms' && windows.has('comms');
    }),
    'a notification opens the thing it is about'
  );
  ok(
    await p.evaluate(() => {
      const before = stage() < 2 && EARLY['AN-025'];
      openFile('AN-025');
      return (
        !!before &&
        document.querySelector('[data-id="file:AN-025"]').textContent.includes(EARLY['AN-025'].body.slice(0, 40))
      );
    }),
    'records hide what the story has not reached yet'
  );
  ok(
    await p.evaluate(async () => {
      progress.open.push(
        ...sealed
          .slice(0, 3)
          .map(s => s.id)
          .filter(id => !isOpen(id))
      );
      progress.got.push('spy-reveal');
      openApp('mission');
      refreshApp('mission');
      const box = !!document.querySelector('[data-spy="poison"]'),
        exp = staffEntries().some(e => e.u === 'petrov' && e.a === 'EXPORT');
      document.querySelector('[data-spy="poison"]').click();
      const asked = !progress.spy && /confirm/.test(document.querySelector('[data-spy="poison"]').textContent);
      document.querySelector('[data-spy="poison"]').click();
      return (
        asked &&
        box &&
        exp &&
        progress.spy === 'poison' &&
        rumorList().at(-1)[1] === 'FALSE CLAIM' &&
        !!document.querySelector('[data-id="mission"] .spy')
      );
    }),
    'the Board reveal: Petrov exports, your choice in Mission Control, the leak poisoned'
  );
  ok(
    await p.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms));
      // the inquiry (act 4) waits for 0x03: the polygraph, the shreds, Site Command and the choice (made above)
      progress.act = { done: { watch: true, blackout: true, relay: true }, t: {} };
      const blocked = unlockSealed('0x03', 'awake').includes('Review hold');
      await w(1200);
      const chip = taskList().now.filter(Boolean)[0]?.t.startsWith('Act 4');
      Object.assign(Q('cmd'), { done: true });
      progress.poly = { at: Date.now() + 1, res: 'NDI' };
      progress.shredDone = true;
      await w(1200);
      const open4 = ACT().done.inquiry;
      // the final act: all stations on, the switch-off, the dive
      progress.open.push('0x03');
      Q('kes').done = true;
      ACT_STATIONS.forEach(([k]) => (progress[k].on = true));
      await w(1200);
      refreshApp('mission');
      document.querySelector('[data-actgo]').click();
      ACT().off = Date.now();
      await w(1300);
      kesDo(
        kesTasks.find(t => t.fin),
        'launch'
      );
      progress.callsDone.push('c-kes-dive'); // Sato's warning rang and ended: the light comes after it
      // an overdue contact report waits while the final act runs
      progress.contacts.unshift({
        id: 'CR-TEST',
        how: 'test',
        at: Date.now() - CONTACT_MINUTES * 60000 + 500,
        st: 'due'
      });
      await w(1300);
      const held = progress.contacts[0].st === 'due';
      // the call at module C: two plain choices, and it waits for you
      const light = kesTasks.find(t => t.fin && t.kind === 'light');
      openApp('kes');
      refreshApp('kes');
      const two = [...document.querySelectorAll(`[data-kact^="${light.id}:"]`)].map(b => b.textContent).join('|');
      light.born -= KES_MISS_MS + 1000;
      kesTick();
      const waits = !light.res;
      kesDo(light, 'hold');
      await w(1300);
      // after the act the report gets its full clock again, not the few seconds it had left
      const fresh = progress.contacts[0].st === 'due' && progress.contacts[0].at > Date.now() - 5000;
      return (
        blocked &&
        chip &&
        open4 &&
        two === 'Hold outside|Fly inside' &&
        waits &&
        held &&
        fresh &&
        ACT().dive === 'held' &&
        ACT().done.final
      );
    }),
    'the acts: a Review hold until the station work is done; the switch-off and the dive end it'
  );
  if (out) await p.screenshot({ path: out + '/' + (mob ? 'm' : 'd') + '-world.png' });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
