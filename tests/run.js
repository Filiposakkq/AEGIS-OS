// Runs every browser test at the sizes it supports and reports one line each.
// Usage: npm test   (or: node tests/run.js [name…], e.g. node tests/run.js desk intel)
// Needs Playwright with Chromium: npm install, then npx playwright install chromium.
const { execFile } = require('child_process'),
  path = require('path'),
  fs = require('fs');
const url = 'file://' + path.resolve(__dirname, '..', 'index.html');
const D = ['1366', '800'],
  P = ['390', '844'];
// [test, sizes it runs at]
const plan = [
  ['debug', [D]],
  ['ux', [D, P]],
  ...['story', 'extras', 'os', 'sim', 'ppl', 'login', 'sec'].map(n => [n, [D, P]]),
  ...['con', 'wall', 'ops'].map(n => [n, [D]]),
  ['phone', [[]]],
  ...[
    'intel',
    'desk',
    'apps',
    'session',
    'paper',
    'clearance',
    'kit',
    'shift',
    'ci',
    'induct',
    'radar',
    'site',
    'out',
    'cmd',
    'kes',
    'inc',
    'storyinc',
    'endings',
    'world',
    'quals',
    'guide',
    'sweep',
    'saves'
  ].map(n => [n, [D, P]]),
  ['display', [['2560', '1440']]]
];
// JSON results report some checks as false when false is the good answer
const OK_FALSE = new Set(['overflow', 'ovf', 'side', 'notYet', 'altQ']); // notYet: not read in before signing; altQ: window gone after Alt+Q
function verdict(code, out) {
  if (code) return 'exit ' + code;
  if (/^FAIL /m.test(out))
    return out
      .split('\n')
      .filter(l => l.startsWith('FAIL '))
      .join('; ');
  const errs = out.replace(/\s+/g, '').match(/"errs":\[([^\]]*)\]/);
  if (errs && errs[1]) return 'errors: ' + errs[1].slice(0, 200);
  const bad = [...out.matchAll(/"(\w+)":\s*false/g)].map(m => m[1]).filter(k => !OK_FALSE.has(k));
  if (bad.length) return 'false: ' + bad.join(', ');
  return '';
}
const only = process.argv.slice(2),
  jobs = plan.filter(([n]) => !only.length || only.includes(n)).flatMap(([n, sizes]) => sizes.map(s => [n, s]));
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
let failed = 0,
  i = 0;
const one = () => {
  const j = jobs[i++];
  if (!j) return Promise.resolve();
  const [n, s] = j;
  return new Promise(res =>
    execFile(
      'node',
      [path.join(__dirname, n + '.test.js'), url, ...s],
      { timeout: 300000, maxBuffer: 1 << 24 },
      (e, out, err) => {
        const v = verdict(e ? e.code || 1 : 0, out + err);
        if (v) failed++;
        console.log(`${v ? 'FAIL' : 'pass'}  ${n} ${s.slice(0, 2).join('×') || '390×844'}${v ? '  ' + v : ''}`);
        res();
      }
    )
  ).then(one);
};
Promise.all([one(), one(), one()]).then(() => {
  console.log(failed ? `${failed} failed` : 'all passed');
  process.exit(failed ? 1 : 0);
});
