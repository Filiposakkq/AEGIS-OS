// Lists every line the game speaks, as JSON [key, who, text, say], for make.py to voice.
// Usage: node tools/voices/collect.js > /tmp/lines.json   (needs Playwright with Chromium)
// key = the game's hash of `${who}|${text}` in base 36, as js/ops.js and js/sound.js look it up.
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs');
const root = path.resolve(__dirname, '..', '..');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.addInitScript(() => {
    sessionStorage.setItem('aegis-auth', '1');
    localStorage.setItem('aegis-induct', 'skip');
  });
  await p.goto('file://' + path.join(root, 'index.html'));
  await p.waitForTimeout(1500);
  // calls placed from inline code (the duress call in js/os.js) are read from the source
  const inline = [
    ...fs.readFileSync(path.join(root, 'js/os.js'), 'utf8').matchAll(/\['them', '([^']+)'\]|vm: '([^']+)'/g)
  ].map(m => ['quill', m[1] || m[2]]);
  const lines = await p.evaluate(inline => {
    const out = new Map(),
      add = (who, t) => {
        if (typeof t !== 'string' || !t.replace(/\([^)]*\)|…/g, '').trim()) return;
        out.set(who + '|' + t, [hash(who + '|' + t).toString(36), who, t]);
      };
    for (const c of callScript) {
      c.lines.filter(l => l[0] === 'them').forEach(l => add(c.who, l[1]));
      add(c.who, c.vm);
    }
    inline.forEach(([w, t]) => add(w, t));
    // call-backs depend on the story stage, paper out, infractions and condition
    nightShift = () => false;
    for (let s = 0; s <= 4; s++)
      for (let po = 0; po <= 5; po++)
        for (let inf = 0; inf <= 9; inf++)
          for (let cd = 1; cd <= 5; cd++) {
            printsOut = () => po;
            progress.infractions = Array(inf).fill({ what: '' });
            condition = () => [cd, ''];
            for (const sp of [undefined, 'poison', 'confront']) {
              progress.spy = sp;
              for (const [id, f] of Object.entries(callBack)) f(s).forEach(t => add(id, t));
            }
          }
    for (const [id, t] of Object.entries(afterHours)) add(id, t);
    for (const [n, f] of Object.entries(dialSpecial))
      for (let s = 0; s <= 4; s++) f(s).forEach(t => add(n === '478' ? 'op478' : 'ext' + n, t));
    for (const x of people) {
      add(x.id, `${x.name} is away from the desk.`);
      add(x.id, 'Leave a message after the tone.');
    }
    for (const [who, list] of Object.entries(confront)) list.forEach(x => x.them.forEach(t => add(who, t)));
    // snd.voice: reel passages and voice recordings in the archive
    for (const r of reels) for (const s of r.segs) if (!s.morse && s.text[0] !== '(') add('tape', s.text);
    for (const f of data) if (f.audio && f.audio.type === 'voice') add('tape', f.audio.text);
    return [...out.values()];
  }, inline);
  // spoken text: stage directions in brackets are captions only
  console.log(
    JSON.stringify(
      lines.map(([k, w, t]) => [
        k,
        w,
        t,
        t
          .replace(/\([^)]*\)/g, ' ')
          .replace(/…/g, ', ')
          .replace(/\s+/g, ' ')
          .trim()
      ])
    )
  );
  await b.close();
})();
