// Interface scale on a large monitor, and call voices (with a stand-in speech engine: headless Chromium has no voices).
const { chromium } = require('playwright');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    (localStorage.setItem('aegis-guide-hint', '1'), localStorage.setItem('aegis-induct', 'skip'));
    const said = (window.__said = []);
    window.SpeechSynthesisUtterance = class {
      constructor(t) {
        this.text = t;
      }
    };
    const fake = {
      getVoices: () => [
        { name: 'Zuzana', lang: 'cs-CZ' },
        { name: 'Microsoft David', lang: 'en-US' },
        { name: 'Google UK English Female', lang: 'en-GB' },
        { name: 'Google UK English Male', lang: 'en-GB' }
      ],
      speak: u => said.push(u),
      cancel: () => {},
      addEventListener: () => {}
    };
    Object.defineProperty(window, 'speechSynthesis', { value: fake });
  });
  await p.goto(url);
  await p.waitForTimeout(1200);
  await p.evaluate(() => {
    document.querySelector('#loginPass').value = 'x';
    document.querySelector('#unlockScreen').click();
  });
  await p.waitForTimeout(800);
  const ok = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) process.exitCode = 1;
  };
  // scale: auto grows the interface, and it still fits the screen
  const sc = await p.evaluate(() => [
    document.documentElement.currentCSSZoom,
    document.documentElement.scrollHeight <= innerHeight + 1
  ]);
  ok(sc[0] === 1.5 && sc[1], 'auto interface scale ' + sc[0]);
  await p.evaluate(() => openApp('archive'));
  // the window's open animation moves it; measure once it has finished (a fixed wait failed under load)
  await p.waitForFunction(() => {
    const w = document.querySelector('.window[data-id="archive"]');
    return w && !w.getAnimations().some(a => a.playState === 'running');
  });
  await p.waitForTimeout(100);
  const head = '.window[data-id="archive"] .titlebar, .window[data-id="archive"] header';
  const at = async () =>
    p.evaluate(h => {
      const r = document.querySelector(h).getBoundingClientRect();
      return [r.left + 60, r.top + 8];
    }, head);
  const a = await at();
  await p.mouse.move(a[0], a[1]);
  await p.mouse.down();
  await p.mouse.move(a[0] + 150, a[1] + 90, { steps: 5 });
  await p.mouse.up();
  const c = await at();
  ok(
    Math.abs(c[0] - a[0] - 150) < 3 && Math.abs(c[1] - a[1] - 90) < 3,
    'window follows the pointer when scaled ' + [c[0] - a[0], c[1] - a[1]].map(Math.round)
  );
  // voices: English only, one per caller, by gender
  ok(
    await p.evaluate(
      () =>
        snd.utter('x', 'quill', 'f').voice.name === 'Google UK English Female' &&
        snd.utter('x', 'rusk', 'm').voice.lang.startsWith('en') &&
        !/Female|Zuzana/.test(snd.utter('x', 'rusk', 'm').voice.name)
    ),
    'English voice per caller'
  );
  // a call waits for each line to finish, and captions light up as words are said
  await p.evaluate(() => {
    incoming({
      id: 't-voice',
      who: 'quill',
      lines: [
        ['them', 'Security Office, Quill speaking.'],
        ['them', 'Second line.']
      ],
      vm: 'x'
    });
    answer();
  });
  await p.waitForTimeout(2600);
  const first = await p.evaluate(() => {
    const u = __said[__said.length - 1];
    u.onboundary({ name: 'word', charIndex: 9 });
    return [call.i, u.text, document.querySelector('#callUI .said')?.textContent];
  });
  await p.waitForTimeout(1500);
  const held = await p.evaluate(() => call.i);
  await p.evaluate(() => __said[__said.length - 1].onend());
  await p.waitForTimeout(700);
  const next = await p.evaluate(() => [call.i, __said[__said.length - 1].text]);
  ok(
    first[0] === 1 &&
      /Quill/.test(first[1]) &&
      first[2].trim() === 'Security' &&
      held === 1 &&
      next[0] === 2 &&
      next[1] === 'Second line.',
    'lines wait for the voice; captions follow it'
  );
  ok(
    await p.evaluate(() => {
      const k = hash('quill|Test clip.').toString(36);
      voiceClips[k] = 1;
      // every clip goes through the one shared element, so it still plays after the tap is over
      vox.play = () => Promise.resolve();
      let done = false;
      const r = speak('Test clip.', 'quill', () => (done = true));
      vox.onended();
      return r && vox.src.endsWith('audio/voice/' + k + '.mp3') && done && !speak('(tape hiss)', 'quill');
    }),
    'pre-made clip plays; stage directions stay silent'
  );
  await p.evaluate(() => {
    settings.voice = 'off';
  });
  ok(await p.evaluate(() => !speak('Test', 'quill')), 'captions only');
  await p.screenshot({ path: 'tests/out/display-scaled.png' });
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
