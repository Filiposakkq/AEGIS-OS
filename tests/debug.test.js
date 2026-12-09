// The data checks of the debug panel (js/debug.js) find no problems, every image loads, and the panel opens.
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path');
(async () => {
  const [url, w, h] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    (localStorage.setItem('aegis-guide-hint', '1'), localStorage.setItem('aegis-induct', 'skip'));
  });
  await p.goto(url + '?debug');
  await p.waitForTimeout(1200);
  let fail = 0;
  const ok = (c, m) => (c ? console.log('ok   ' + m) : (fail++, console.log('FAIL ' + m)));
  const root = path.join(__dirname, '..'),
    src = fs
      .readFileSync(path.join(root, 'index.html'), 'utf8')
      .match(/js\/[\w/]+\.js/g)
      .map(f => fs.readFileSync(path.join(root, f), 'utf8'))
      .join('\n');
  const probs = await p.evaluate(src => debugChecks(src), src);
  ok(!probs.length, 'data checks\n  ' + probs.join('\n  '));
  const img = await p.evaluate(() => debugImages());
  ok(!img.length, 'images load ' + img.join(' '));
  await p.click('#dbgBtn');
  ok(await p.isVisible('#dbg .dbg-t'), 'debug panel opens');
  await p.goto(url + '?debug=0');
  await p.waitForTimeout(800);
  ok(!(await p.$('#dbgBtn')), 'debug=0 turns it off');
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close();
  process.exit(fail ? 1 : 0);
})();
