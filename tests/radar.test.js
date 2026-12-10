// Air Watch and the Evidence Board's Case tab: tracks, right and wrong calls, radio talk, the alert pair, flight strips,
// consequences, evidence cards.
const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h, out = __dirname + '/out'] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.addInitScript(
    () => (sessionStorage.setItem('aegis-auth', '1'), localStorage.setItem('aegis-induct', 'skip'))
  );
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url);
  await p.waitForTimeout(1800);
  await p.evaluate(() => (document.querySelector('#lockscreen').style.display = 'none'));
  const o = {};
  // not issued below ANALYST
  await p.evaluate(() => openApp('radar'));
  await p.waitForTimeout(300);
  o.locked = await p.evaluate(() => !!document.querySelector('.rd-closed') && !progress.radar.on);
  await p.evaluate(() => {
    closeWindow(windows.get('radar'));
    progress.rank = 1;
    Q('air').done = true;
    openApp('radar');
  });
  await p.waitForTimeout(1500);
  o.watch = await p.evaluate(() => [
    progress.radar.on,
    rdLive().length >= 4,
    !!document.querySelector('.rd-scope .rd-tk')
  ]);
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-radar.png' });
  // decide through the UI: pick a track, identify it, press an action
  // call: [who to call, [proofs]] for a call-in
  const decide = (kind, cls, act, prep, call) =>
    p.evaluate(
      ([kind, cls, act, prep, call]) => {
        const t = rdSpawn(kind);
        if (prep === 'radio') (rdRadio(t), rdTalk(t, 0));
        rdSel = t.id;
        refreshApp('radar');
        const w = windows.get('radar');
        w.querySelector('[data-rcls]').value = cls;
        w.querySelector(`[data-ract="${act}"]`).click();
        if (call) {
          const q = s => windows.get('radar').querySelector(s);
          q(`[data-rag="${call[0]}"]`).click();
          for (const f of call[1]) q(`[data-rpf="${f}"]`).click();
          q('[data-rsend]').click();
        }
        return t.res && t.res.ok;
      },
      [kind, cls, act, prep, call]
    );
  o.civil = await decide('civil', 'airliner', 'log');
  // a right intercept launches the alert pair; it counts once the pair catches the drone
  o.launch = (await decide('drone', 'drone', 'intercept')) === undefined;
  o.drone = await p.evaluate(() => {
    const pr = rdPair(),
      tg = rdTracks.find(x => x.id === pr.target);
    Object.assign(pr, { x: tg.x + 1, y: tg.y });
    rdTick();
    // on its wing, waiting for an order
    // a photo first: a wrong spot is crossed out, the camera pod gives it away
    const held = pr.hold === tg.id && tg.held && !tg.res && !!document.querySelector('.rd-steer .rd-photo');
    document.querySelector('.rd-steer button[data-rvid="0"]').click();
    const look = !pr.vid && !!document.querySelector('.rd-steer button.miss');
    document.querySelector('.rd-steer button[data-rvid="1"]').click();
    document.querySelector('.rd-steer [data-rord="shoot"]').click();
    if (!look) return false;
    return held && tg.res?.ok && tg.res.act === 'shoot' && pr.gone && tg.gone;
  });
  o.spoof = await p.evaluate(() => {
    const t = rdSpawn('spoof');
    rdRadio(t);
    rdTalk(t, 0);
    return t.lied && t.talk.some(([w]) => w === 'note');
  });
  // track numbers carry on after a reload (kept in the save)
  o.seq = await p.evaluate(() => rdSpawn('civil').id === 'TK' + (4100 + progress.radar.seq - 1));
  // the alert pair takes off towards its target, and a tap on the target itself steers it
  o.steer = await p.evaluate(() => {
    const t = Object.assign(rdSpawn('drone'), { x: 20, y: 80 });
    rdLaunch(t);
    refreshApp('radar');
    const pr = rdPair(),
      aimed = Math.abs(pr.hdg - rdBearing(RADAR_MAP.base, t)) < 1;
    pr.want = 0;
    const el = windows.get('radar').querySelector(`.rd-scope [data-rtk="${t.id}"]`),
      r = el.getBoundingClientRect();
    el.dispatchEvent(
      new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })
    );
    const ok = aimed && pr.want !== 0;
    pr.gone = true;
    t.gone = true;
    return ok;
  });
  // strips: a new track sits in Pending; the arrow moves it to Watching
  o.strip = await p.evaluate(() => {
    const t = rdSpawn('civil');
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector(`[data-rbay="${t.id}"]`).click();
    return t.bay === 'watch' && !!w.querySelector(`[data-bay="watch"] [data-strip="${t.id}"]`);
  });
  // the scope explains itself: map key, status line, and plain hints that flag a low drone closing on the airfield
  o.explain = await p.evaluate(() => {
    const t = Object.assign(rdSpawn('drone'), { x: 50, y: 70, hdg: 0 });
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar'),
      cues = w.querySelector('.rd-cues')?.textContent || '';
    const ok =
      w.querySelectorAll('.rd-key li').length >= 8 &&
      /R-4808 (HOT|COLD)/.test(w.querySelector('.rd-hud')?.textContent || '') &&
      /No flight plan/.test(cues) &&
      /Heading for VANTA-3/.test(cues) &&
      !!w.querySelector(`[data-rtk="${t.id}"] .thr`) &&
      !!w.querySelector('.rd-pred.warn');
    t.gone = true;
    return ok;
  });
  o.strayRadio = await decide('stray', 'light', 'log', 'radio');
  o.strayNoRadio = !(await decide('stray', 'light', 'log'));
  const inf0 = await p.evaluate(() => progress.infractions.length);
  o.veil = !(await decide('veil', 'unknown', 'intercept'));
  await p.waitForTimeout(200);
  o.veilCost = await p.evaluate(
    n => progress.infractions.length === n + 1 && /compartmented range/.test(progress.infractions[0].what),
    inf0
  );
  o.ghost = await decide('ghost', 'unknown', 'report', null, ['security', ['time']]);
  o.score = await p.evaluate(() => [progress.radar.ok, progress.radar.bad]);
  // a drone nobody stops overflies the runway
  o.breach = await p.evaluate(() => {
    const t = rdSpawn('drone');
    t.x = 50;
    t.y = 51;
    rdTick();
    return t.res && t.res.act === 'missed' && progress.infractions[0].what.includes('drone');
  });
  // radio replies
  o.radio = await p.evaluate(() => {
    const t = rdSpawn('civil');
    rdSel = t.id;
    refreshApp('radar');
    windows.get('radar').querySelector('[data-rradio]').click();
    return /J-19/.test(windows.get('radar').querySelector('.rd-talk')?.textContent || '');
  });
  // pin the track to the board as evidence
  await p.evaluate(() => windows.get('radar').querySelector('[data-evpin]').click());
  o.evCard = await p.evaluate(() =>
    progress.pins.some(x => x.id.startsWith('ev:') && progress.wev[x.id].k === 'track')
  );
  // a redraw keeps the side panel (a plain aside, no class) where it was scrolled
  o.asideKeep = await p.evaluate(() => {
    const a = windows.get('radar').querySelector('.rd-split aside');
    a.style.maxHeight = '200px';
    a.scrollTop = 120;
    const want = a.scrollTop;
    windows.get('radar')._html = null;
    refreshApp('radar');
    const b = windows.get('radar').querySelector('.rd-split aside');
    b.style.maxHeight = '200px';
    return want > 0 && b !== a;
  });
  // the new watch: strikes from the tests above would suspend the station, so start clean
  await p.evaluate(() => {
    Object.assign(Q('air'), { done: true, strikes: 0, suspended: false });
    RD().on = true;
    qualReset('air');
    refreshApp('radar');
  });
  // emergency codes and the new threats, each decided the right way
  o.nordo = await decide('nordo', 'airliner', 'log');
  o.hijack = await decide('hijack', 'airliner', 'report', null, ['security', ['sq']]);
  o.jam = await decide('jam', 'jamming', 'report', null, ['coast', ['path']]);
  o.loiter = await decide('loiter', 'light', 'report', null, ['security', ['path']]);
  // weak proof is sent back once; the wrong people is a wrong call
  o.callBack = await p.evaluate(() => {
    const t = rdSpawn('hijack');
    rdSel = t.id;
    refreshApp('radar');
    const q = s => windows.get('radar').querySelector(s);
    q('[data-rcls]').value = 'airliner';
    q('[data-ract="report"]').click();
    q('[data-rag="security"]').click();
    q('[data-rpf="time"]').click();
    q('[data-rsend]').click();
    const back = !t.res && !!q('.rd-callin .rd-res.bad');
    q('[data-rpf="sq"]').click();
    q('[data-rsend]').click();
    return back && t.res?.ok;
  });
  o.callWrong = !(await decide('jam', 'jamming', 'report', null, ['police', ['path']]));
  // IFF: a trainer answers with the friend code after a moment
  o.iff = await p.evaluate(() => {
    const t = rdSpawn('mil');
    rdSel = t.id;
    refreshApp('radar');
    windows.get('radar').querySelector('[data-riff]').click();
    const wait = /Interrogating/.test(windows.get('radar').querySelector('.rd-live').textContent);
    t.iff.at -= 3000;
    rdDraw();
    const ok = wait && /MODE 4 VALID/.test(windows.get('radar').querySelector('.rd-live').textContent);
    t.gone = true;
    return ok;
  });
  // build a call: a lost pilot told to turn north is dealt with; naming another callsign turns that one
  o.build = await p.evaluate(() => {
    const t = rdSpawn('stray'),
      other = rdSpawn('civil');
    Object.assign(t, { x: 90, y: 95, hdg: 315 });
    Object.assign(other, { x: 88, y: 93 });
    rdSel = t.id;
    refreshApp('radar');
    const q = s => windows.get('radar').querySelector(s);
    q('[data-rradio]').click();
    q('[data-rsay="1"]').click(); // "continue": the talk ends, the builder appears
    q('[data-rbw="*"]').click();
    q('[data-rbi="hdg"]').click();
    q('[data-rbv="0"]').click();
    const said = /turn heading zero zero zero/.test(q('.rd-said').textContent);
    q('[data-rtx]').click();
    const turned = t.hdg === 0 && t.radioed;
    q(`[data-rbw="${other.cs}"]`).click();
    q('[data-rbi="hdg"]').click();
    q('[data-rbv="90"]').click();
    q('[data-rtx]').click();
    const wrong = other.hdg === 90 && t.talk.some(([w, x]) => w === 'note' && x.startsWith(other.cs));
    t.gone = other.gone = true;
    return said && turned && wrong;
  });
  // warning signals: a drone ignores all three; a smuggler gives in by the warning shot
  o.signals = await p.evaluate(() => {
    const hold = kind => {
      const t = rdSpawn(kind);
      Object.assign(t, { x: 30, y: 30 });
      t.chase = true;
      rdTracks.push({
        id: 'AP' + ++rdSeq,
        kind: 'pair',
        cs: 'ALERT 1',
        x: 31,
        y: 30,
        hdg: 0,
        want: 0,
        spd: 480,
        alt: 15000,
        target: t.id,
        fuel: Date.now() + 99999
      });
      rdTick();
      rdVid(RADAR_PHOTO[kind].spots.findIndex(x => x[3]));
      return t;
    };
    const d = hold('drone');
    for (let i = 0; i < 3; i++) rdSignal();
    const ignored = !d.res && /Nobody is flying it/.test(rdPair().sigTxt) && !rdOrdHtml(rdPair()).includes('data-rsig');
    rdOrder('shoot');
    const sm = hold('smuggle');
    for (let i = 0; i < 3 && !sm.res; i++) rdSignal();
    const ok = ignored && d.res?.ok && sm.res?.ok && sm.landing;
    sm.gone = true;
    rdTick();
    return ok;
  });
  o.hijackScramble = !(await decide('hijack', 'airliner', 'intercept'));
  // a mayday is talked down over the radio and lands; the radio button explains guard
  o.mayday = await p.evaluate(() => {
    const t = rdSpawn('mayday');
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar'),
      explained = /121\.5 MHz/.test(w.querySelector('.rd-guard')?.textContent || '');
    w.querySelector('[data-rradio]').click();
    windows.get('radar').querySelector('[data-rsay="1"]').click(); // divert to Aske: refused, still in trouble
    const again = !t.landing && t.opts?.length === 1;
    windows.get('radar').querySelector('[data-rsay="0"]').click(); // cleared to land
    Object.assign(t, { x: 50.5, y: 50.5 });
    rdTick();
    return (
      explained &&
      again &&
      t.res?.ok &&
      t.res.act === 'assist' &&
      !!windows.get('radar').querySelector('.rd-fx.k-landed')
    );
  });
  o.maydayDitch = await p.evaluate(() => {
    const t = rdSpawn('mayday');
    t.die = Date.now() - 1;
    rdTick();
    return t.res?.act === 'missed' && /distress/.test(progress.infractions[0].what);
  });
  // a storm over the airfield grounds the pair, hides tracks inside it, and the scope says so
  o.storm = await p.evaluate(() => {
    rdStorm = { x: 50, y: 50, r: 13 };
    const t = rdSpawn('drone');
    Object.assign(t, { x: 48, y: 52 });
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector('[data-rcls]').value = 'drone';
    w.querySelector('[data-ract="intercept"]').click();
    const ok =
      rdGrounded() &&
      !rdPair() &&
      !t.res &&
      !!w.querySelector(`[data-rtk="${t.id}"].wx`) &&
      /grounded/.test(w.querySelector('.rd-hud').textContent);
    rdStorm = null;
    t.gone = true;
    return ok;
  });
  // the side view shows every track by height
  o.prof = await p.evaluate(() => document.querySelectorAll('.rd-prof .rd-pd').length >= rdLive().length - 1);
  // a conflict: two airliners head-on at one level; a climb over the radio separates them
  o.conflict = await p.evaluate(() => {
    const a = rdSpawn('conflict'),
      b = rdTracks[rdTracks.length - 1];
    Object.assign(a, { x: 30, y: 25, hdg: 90, spd: 450, alt: 35000 });
    Object.assign(b, { x: 60, y: 25, hdg: 270, spd: 450, alt: 35000 });
    rdTick();
    rdSel = a.id;
    refreshApp('radar');
    const w = windows.get('radar'),
      seen =
        !!w.querySelector('.rd-cf line') &&
        /CONFLICT/.test(w.querySelector('.rd-hud').textContent) &&
        /CONFLICT/.test(w.querySelector('.rd-cues').textContent);
    w.querySelector('[data-rradio]').click();
    const climb = /climb/.test(w.querySelector('[data-rsay="0"]').textContent);
    windows.get('radar').querySelector('[data-rsay="0"]').click();
    a.alt = a.climb;
    rdTick();
    const ok = seen && climb && a.climb === 37000 && RD().log[0].act === 'separate' && RD().log[0].ok;
    a.gone = b.gone = true;
    return ok;
  });
  o.sepLost = await p.evaluate(() => {
    const a = rdSpawn('conflict'),
      b = rdTracks[rdTracks.length - 1];
    Object.assign(a, { x: 40, y: 30, hdg: 90, alt: 33000 });
    Object.assign(b, { x: 41, y: 30, hdg: 270, alt: 33000 });
    rdTick();
    const ok = RD().log[0].act === 'separate' && !RD().log[0].ok;
    a.gone = b.gone = true;
    return ok;
  });
  // an escort order: scramble at REACH 41, catch it, order shadow, and it lands with the pair on its wing
  o.escort = await p.evaluate(() => {
    const t = rdSpawn('vip');
    Object.assign(t, { x: 60, y: 40 });
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector('[data-rcls]').value = 'military';
    w.querySelector('[data-ract="intercept"]').click();
    const pr = rdPair();
    Object.assign(pr, { x: t.x + 1, y: t.y, spd: 480 });
    rdTick();
    document.querySelector('.rd-steer button[data-rvid="0"]').click();
    document.querySelector('.rd-steer [data-rord="shadow"]').click();
    rdRwy = 0;
    refreshApp('radar');
    document.querySelector(`[data-rclr="${t.id}"]`).click(); // runway 27: cleared to land
    const ok = t.res?.ok && t.escorted && !pr.gone && t.clr;
    Object.assign(t, { x: 50.5, y: 50.5 });
    rdTick();
    rdTick();
    return ok && t.gone && rdFx?.k === 'escort' && pr.gone;
  });
  // a smuggler goes dark over the coast; forced down by the pair, it lands at VANTA-3
  o.smuggleLand = await p.evaluate(() => {
    const t = rdSpawn('smuggle');
    Object.assign(t, { x: 20.5, y: 50 });
    rdTick();
    const dark = t.dark && !t.sq;
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar');
    w.querySelector('[data-rcls]').value = 'light';
    w.querySelector('[data-ract="intercept"]').click();
    const pr = rdPair();
    Object.assign(pr, { x: t.x + 1, y: t.y, spd: 480 });
    rdTick();
    rdOrder('land');
    const ok = dark && t.res?.ok && t.landing;
    t.gone = true;
    rdTick();
    return ok && !rdPair();
  });
  // or it drops below the radar at a strip: mark the spot, then report it
  o.smuggleMark = await p.evaluate(() => {
    const t = rdSpawn('smuggle');
    Object.assign(t, { x: t.strip.x - 0.5, y: t.strip.y });
    rdTick();
    rdSel = t.id;
    refreshApp('radar');
    const low = t.low && !!document.querySelector(`.rd-tk.low[data-rtk="${t.id}"]`);
    document.querySelector('[data-rmark]').click();
    const el = document.querySelector(`.rd-tk.low[data-rtk="${t.id}"] .hit`),
      r = el.getBoundingClientRect();
    el.dispatchEvent(
      new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })
    );
    const marked = !!t.mark && !!document.querySelector('.rd-mark');
    const q = s => windows.get('radar').querySelector(s);
    q('[data-rcls]').value = 'light';
    q('[data-ract="report"]').click();
    q('[data-rag="police"]').click();
    q('[data-rpf="mark"]').click();
    q('[data-rsend]').click();
    return low && marked && t.res?.ok;
  });
  // two jets: a second scramble while they fly together sends ALERT 2 after it
  o.split = await p.evaluate(() => {
    const a = Object.assign(rdSpawn('drone'), { x: 20, y: 20 }),
      b = Object.assign(rdSpawn('drone'), { x: 80, y: 30 });
    rdLaunch(a);
    rdPair().spd = 480;
    rdSel = b.id;
    refreshApp('radar');
    const q = s => windows.get('radar').querySelector(s);
    q('[data-rcls]').value = 'drone';
    q('[data-ract="intercept"]').click();
    const P = rdPairs(),
      two = P.length === 2 && P[1].cs === 'ALERT 2' && P[1].target === b.id && rdJet === P[1].id && P[0].solo;
    const tabs = document.querySelectorAll('.rd-steer .rd-jets button').length === 2;
    document.querySelector(`.rd-steer .rd-jets [data-rjet="${P[0].id}"]`).click();
    const pick = rdJet === P[0].id;
    for (const x of [...P, a, b]) x.gone = true;
    return two && tabs && pick;
  });
  // the tanker finds the jet and fills it up
  o.tanker = await p.evaluate(() => {
    const d = Object.assign(rdSpawn('drone'), { x: 20, y: 80 });
    rdLaunch(d);
    const j = rdPair();
    Object.assign(j, { spd: 480, fuel: Date.now() + 5000 });
    refreshApp('radar');
    document.querySelector('[data-rtank]').click();
    const k = rdTanker();
    Object.assign(k, { x: j.x + 1, y: j.y });
    rdTick();
    const ok = !!k && j.fuel > Date.now() + 30000 && rdFx?.k === 'refuel' && !document.querySelector('[data-rtank]');
    j.gone = d.gone = k.gone = true;
    return ok;
  });
  // the knobs: the clutter filter at SLOW hides a drone; gain HIGH sees into a storm
  o.knobs = await p.evaluate(() => {
    const d = Object.assign(rdSpawn('drone'), { x: 30, y: 30 });
    refreshApp('radar');
    const sc = () => !!document.querySelector(`.rd-scope [data-rtk="${d.id}"]`),
      seen = sc();
    RD().filt = 3;
    rdDraw();
    const hid = !sc();
    document.querySelector('[data-rknob="filt"]').click(); // round to OFF
    const back = RD().filt === 0 && sc();
    rdStorm = { x: 30, y: 30, r: 13 };
    rdDraw();
    const faint = !!document.querySelector(`[data-rtk="${d.id}"].wx`);
    RD().gain = 2;
    rdDraw();
    const clear = !document.querySelector(`[data-rtk="${d.id}"].wx`) && !!document.querySelector('.rd-noise circle');
    RD().gain = 1;
    rdStorm = null;
    d.gone = true;
    return seen && hid && back && faint && clear && document.querySelectorAll('.rd-knob').length === 2;
  });
  // drag a heading out of a selected airliner: it turns, and the call is in the radio log
  o.vector = await p.evaluate(() => {
    const t = Object.assign(rdSpawn('civil'), { x: 40, y: 60, hdg: 90 });
    rdSel = t.id;
    refreshApp('radar');
    const el = document.querySelector(`.rd-scope [data-rtk="${t.id}"] .hit`),
      r = el.getBoundingClientRect(),
      x = r.x + r.width / 2,
      y = r.y + r.height / 2,
      ev = (k, x, y, on) =>
        on.dispatchEvent(new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 7 }));
    ev('pointerdown', x, y, el);
    ev('pointermove', x, y - 40, document);
    ev('pointermove', x, y - 80, document);
    ev('pointerup', x, y - 80, document);
    const ok = t.hdg === 0 && t.talk?.some(([w, s]) => w === 'you' && /turn heading zero zero zero/.test(s));
    t.gone = true;
    return ok;
  });
  // runway 27: no clearance is a go-around; cleared, it lands and the runway is busy; a mayday goes first
  o.runway = await p.evaluate(() => {
    rdRwy = 0;
    const a = rdSpawn('arr');
    Object.assign(a, { x: 50.5, y: 50.5 });
    rdTick();
    const ga = !a.gone && a.ga === 1 && RD().log[0].act === 'go-around';
    refreshApp('radar');
    document.querySelector(`[data-rclr="${a.id}"]`).click();
    Object.assign(a, { x: 50.5, y: 50.5 });
    rdTick();
    const landed = a.gone && rdRwy > Date.now() && /OCCUPIED/.test(document.querySelector('.rd-rwy').textContent);
    const b = rdSpawn('arr');
    rdClear(b);
    Object.assign(b, { x: 50.5, y: 50.5 });
    rdTick();
    const busy = !b.gone && b.ga === 1;
    const m = Object.assign(rdSpawn('mayday'), { landing: true }),
      c = rdSpawn('arr');
    rdClear(c);
    const first = RD().log[0].act === 'clear' && !RD().log[0].ok;
    rdRwy = 0;
    for (const x of [b, m, c]) x.gone = true;
    return ga && landed && busy && first;
  });
  // the new moments show on the scope: the radio call leaving VANTA-3, and an IFF question
  o.visuals = await p.evaluate(() => {
    const t = rdSpawn('civil');
    rdSel = t.id;
    refreshApp('radar');
    document.querySelector('[data-rradio]').click();
    rdDraw();
    const tx = !!document.querySelector('.rd-txw circle');
    document.querySelector('[data-riff]').click();
    rdDraw();
    const iff = !!document.querySelector('.rd-iffp');
    t.iff.at -= 3000;
    rdDraw();
    const tag = /IFF · CIVIL/.test(document.querySelector(`[data-rtk="${t.id}"]`).textContent);
    t.gone = true;
    return tx && iff && tag;
  });
  // hints fade with your record: urgent only, then on request
  o.hints = await p.evaluate(() => {
    const ok0 = RD().ok,
      t = rdSpawn('civil');
    rdSel = t.id;
    RD().ok = 20;
    refreshApp('radar');
    const mid = !/Flight plan on file/.test(document.querySelector('.rd-cues').textContent);
    RD().ok = 50;
    refreshApp('radar');
    const off = !document.querySelector('.rd-cues ul') && !!document.querySelector('[data-rhint]');
    document.querySelector('[data-rhint]').click();
    const shown = !!document.querySelector('.rd-cues ul');
    RD().ok = ok0;
    t.gone = true;
    return mid && off && shown;
  });
  // the rush, a normal spell, a quiet one; and the Air Watch sounds play
  o.rush = await p.evaluate(
    () =>
      rdPhaseNow(0) === 'rush' &&
      rdPhaseNow(RADAR_RUSH_MS) === '' &&
      rdPhaseNow(RADAR_RUSH_MS * 2) === 'quiet' &&
      ['rdradio', 'rdalarm', 'rdconflict', 'rdjet'].every(k => snd.play(k) > 0)
  );
  // handing over the watch gives a graded report
  o.report = await p.evaluate(() => {
    windows.get('radar').querySelector('.rd-top [data-rwatch]').click();
    const w = windows.get('radar'),
      ok =
        !progress.radar.on &&
        !!w.querySelector('.rd-report .rd-grade') &&
        w.querySelectorAll('.rd-nums span').length >= 5;
    w.querySelector('.rd-report [data-rwatch]').click();
    return ok && progress.radar.on && !windows.get('radar').querySelector('.rd-report');
  });
  for (const t of ['notes', 'log', 'tiers']) {
    await p.evaluate(t => document.querySelector(`[data-rtab="${t}"]`).click(), t);
    await p.waitForTimeout(150);
  }
  // rare nights: a swarm is a call, not a scramble
  await p.evaluate(() => document.querySelector('[data-rtab="scope"]').click());
  o.swarm = await decide('swarm', 'drone', 'report', null, ['security', ['path']]);
  o.swarmScramble = !(await decide('swarm', 'drone', 'intercept'));
  // an airliner squawking 7700 is talked into VANTA-3 and lands first
  o.divert = await p.evaluate(() => {
    for (const x of rdPairs()) x.gone = true;
    rdRwy = 0;
    const t = rdSpawn('divert');
    rdRadio(t);
    rdTalk(t, 0);
    Object.assign(t, { x: 50.5, y: 50.5 });
    rdTick();
    return t.gone && t.res?.ok && RD().log[0].act === 'assist';
  });
  // the defector: scramble, read the photo, lead it down; logging the lost trainer needs the radio first
  o.defectLaunch = (await decide('defect', 'military', 'intercept')) === undefined;
  o.defect = await p.evaluate(() => {
    const pr = rdPair(),
      tg = rdTracks.find(x => x.id === pr.target);
    Object.assign(pr, { x: tg.x + 1, y: tg.y });
    rdTick();
    rdVid(0);
    rdSignal();
    return tg.res?.ok && tg.res.act === 'land' && tg.landing;
  });
  o.lostNoRadio = !(await decide('lostf', 'military', 'log'));
  o.lost = await decide('lostf', 'military', 'log', 'radio');
  // story echoes: only once the record is read, and the pinned card carries the record
  o.echo = await p.evaluate(() => {
    const mix = { ...RADAR_MIX };
    for (const k in RADAR_MIX) RADAR_MIX[k] = 0;
    RADAR_MIX.hangar = 1;
    progress.seen = progress.seen.filter(x => x !== 'IMG-004');
    const before = rdPickKind();
    progress.seen.push('IMG-004');
    const after = rdPickKind();
    Object.assign(RADAR_MIX, mix);
    const t = rdSpawn('hangar');
    rdSel = t.id;
    refreshApp('radar');
    const w = windows.get('radar'),
      ok =
        before === 'civil' &&
        after === 'hangar' &&
        !!w.querySelector('.rd-echo [data-file="IMG-004"]') &&
        !!w.querySelector('.rd-detail [data-evpin="track"][data-r="IMG-004"]');
    t.gone = true;
    return ok;
  });
  o.shape = await decide('shape', 'unknown', 'log');
  // Air Watch medals: a clean watch with three landings earns two; a weak one earns none
  o.medals = await p.evaluate(() => {
    RD().feats = {};
    rdFeats({ calls: [{ ok: true }, { ok: false }], land: 1 });
    const none = !Object.keys(RD().feats).length;
    rdFeats({ calls: Array(9).fill({ ok: true, k: 'civil' }), land: 3 });
    const got = MEDALS.filter(m => ['cleanwatch', 'runway'].includes(m.id)).every(m => m.got());
    RD().feats = {};
    return none && got;
  });
  // guided drills: a cleared scope, a coach that moves on as you go, nothing counts, the watch comes back
  o.drills = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)),
      until = async f => {
        for (let i = 0; i < 30 && !f(); i++) await wait(100);
        return !!f();
      },
      q = s => windows.get('radar').querySelector(s),
      before = rdTracks.length,
      score = [RD().ok, RD().bad];
    q('[data-rtab="drills"]').click();
    const list = document.querySelectorAll('.rd-drill').length === RADAR_DRILLS.length;
    q('[data-rdrill="log"]').click();
    const t = rdDrill.t,
      clean = rdLive().length === 1;
    const hl = await until(() => q(`.rd-tk.rd-hl[data-rtk="${t.id}"]`));
    rdSel = t.id;
    refreshApp('radar');
    const step2 = await until(() => /STEP 2 OF 2/.test(q('.rd-coach').textContent) && q('.rd-hl[data-rcls]'));
    q('[data-rcls]').value = 'airliner';
    q('[data-ract="log"]').click();
    const done = await until(() => /DONE/.test(q('.rd-coach').textContent) && RD().drills.includes('log'));
    const counted = RD().ok !== score[0] || RD().bad !== score[1];
    // the runway drill, and a wrong move offers a retry
    q('[data-rdrill-end]').click();
    q('[data-rdrill="rwy"]').click();
    const a = rdDrill.t;
    q(`[data-rclr="${a.id}"]`).click();
    Object.assign(a, { x: 50.5, y: 50.5 });
    rdTick();
    const rwy = await until(() => RD().drills.includes('rwy'));
    q('[data-rdrill-end]').click();
    q('[data-rdrill="radio"]').click();
    rdSel = rdDrill.t.id;
    refreshApp('radar');
    q('[data-rcls]').value = 'light';
    q('[data-ract="log"]').click();
    const retry = await until(() => q('.rd-coach.bad [data-rdrill="radio"]'));
    q('[data-rdrill-end]').click();
    const back = !rdDrill && rdTracks.length === before && rdTab === 'drills';
    return list && clean && hl && step2 && done && !counted && rwy && retry && back;
  });
  await p.evaluate(() => document.querySelector('[data-rtab="tiers"]').click());
  o.tabs = await p.evaluate(() => document.querySelectorAll('.rd-tier').length === RADAR_TIERS.length);
  // the board's Case tab: a wrong answer, then the right one with the right cards
  await p.evaluate(() => {
    for (const id of ['FO-033', 'OP-016']) pinRecord(id, true);
    wallTab = 'case';
    openApp('board');
  });
  await p.waitForTimeout(400);
  const present = (ans, cards) =>
    p.evaluate(
      ([ans, cards]) => {
        const f = document.querySelector('[data-case="k-478"]');
        f.querySelector(`[name="a"][value="${ans}"]`).checked = true;
        for (const c of cards) f.querySelector(`[name="c"][value="${c}"]`).checked = true;
        f.querySelector('button.action').click();
        return progress.cases['k-478']?.ok;
      },
      [ans, cards]
    );
  o.caseNo = (await present(0, ['FO-033'])) === 'no';
  await p.evaluate(() => (progress.cases['k-478'].at = 0) || refreshApp('board'));
  o.caseWeak = (await present(1, ['FO-033'])) === 'weak';
  await p.evaluate(() => (progress.cases['k-478'].at = 0) || refreshApp('board'));
  o.caseYes = (await present(1, ['FO-033', 'OP-016'])) === 'yes';
  if (out) await p.screenshot({ path: out + '/' + (w < 700 ? 'm' : 'd') + '-case.png' });
  o.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  o.errs = errs;
  console.log(JSON.stringify(o));
  await b.close();
})();
