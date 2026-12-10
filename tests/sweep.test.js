// Batch G1: opens every station, every tab, in every state (on duty, drill, live incident, evacuated, lockdown)
// and reports page errors, sideways scroll, panels that overlap, and (on phone) tap targets under 44 px.
// Any finding fails the run.
const { chromium } = require('playwright');
(async () => {
  const [, , url, w, h] = process.argv;
  const mob = +w < 700;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, isMobile: mob, hasTouch: mob });
  await p.addInitScript(
    () => (sessionStorage.setItem('aegis-auth', '1'), localStorage.setItem('aegis-induct', 'skip'))
  );
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url);
  await p.waitForTimeout(1800);
  await p.evaluate(() => {
    document.querySelector('#lockscreen').style.display = 'none';
    progress.rank = 4;
    progress.open = sealed.map(s => s.id);
    progress.briefed.push('NIGHTGLASS', 'KESTREL');
    ['air', 'site', 'out', 'cmd', 'kes'].forEach(k => (Q(k).done = true));
  });
  const APPS = ['radar', 'site', 'out', 'cmd', 'kes'];
  // each state: set up, then undo, in the page
  const STATES = {
    duty: () => {},
    incident: () => stormStart(60000, false),
    evac: () => (CM().evac = true),
    lockdown: () => ((CM().evac = false), (CM().lock = true)),
    drill: () => ((CM().lock = false), (incNow = null))
  };
  const found = { scroll: [], overlap: [], small: [] };
  let seen = 0; // screens checked: a tab selector that finds nothing shows up here
  for (const [st, fn] of Object.entries(STATES)) {
    await p.evaluate(`(${fn})()`);
    for (const app of APPS) {
      const tabs = await p.evaluate(app => {
        for (const w of [...windows.values()]) closeWindow(w);
        [RD, ST, OT, CM, KS].forEach(s => (s().on = true));
        openApp(app);
        return [...windows.get(app).querySelectorAll('.apptabs button, .tabbar button, .ws-list button')].map(b =>
          b.textContent.trim()
        );
      }, app);
      if (st === 'drill') {
        // the Drills tab, then the first drill's Start button
        const started = await p.evaluate(app => {
          const win = windows.get(app),
            t = [...win.querySelectorAll('.apptabs button, .tabbar button, .ws-list button')].find(b =>
              /drill/i.test(b.textContent)
            );
          if (!t) return false;
          t.click();
          const s = [...windows.get(app).querySelectorAll('button')].find(b =>
            [...b.attributes].some(a => /^data-.*drill$/.test(a.name))
          );
          s?.click();
          return !!s;
        }, app);
        if (!started) continue;
      }
      for (const tab of st === 'drill' ? [null] : tabs) {
        seen++;
        const r = await p.evaluate(
          async ([app, tab, mob]) => {
            const win = windows.get(app);
            if (tab)
              [...win.querySelectorAll('.apptabs button, .tabbar button, .ws-list button')]
                .find(b => b.textContent.trim() === tab)
                ?.click();
            await new Promise(r => setTimeout(r, 150));
            const body = windows.get(app).querySelector('.body'),
              vis = e => {
                const r = e.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
              },
              name = e =>
                e.tagName.toLowerCase() +
                (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '') +
                (e.textContent.trim() ? ' "' + e.textContent.trim().slice(0, 24) + '"' : '');
            const out = { scroll: [], overlap: [], small: [] };
            const wide = () => document.documentElement.scrollWidth > innerWidth + 1;
            // a window or banner sliding in overflows for a moment: only a second look counts
            if (wide() && (await new Promise(r => setTimeout(r, 400)), wide())) out.scroll.push('page');
            // sideways scroll inside the window: something wider than the window that does not scroll on purpose
            for (const e of body.querySelectorAll('*')) {
              const cs = getComputedStyle(e);
              if (/auto|scroll/.test(cs.overflowX) && e !== body) continue;
              if (e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible' && vis(e) && e.tagName !== 'svg') {
                if (
                  !e.closest('[style*="overflow"]') &&
                  !/auto|scroll/.test(getComputedStyle(e.parentElement).overflowX)
                )
                  out.scroll.push(name(e));
              }
            }
            // flex and grid children that overlap each other
            for (const e of body.querySelectorAll('*')) {
              const d = getComputedStyle(e).display;
              if (!/flex|grid/.test(d) || !vis(e)) continue;
              // decorative overlays (pointer-events none, like the radar sweep) stack on purpose
              const kids = [...e.children].filter(
                k =>
                  vis(k) &&
                  !/absolute|fixed/.test(getComputedStyle(k).position) &&
                  getComputedStyle(k).pointerEvents !== 'none'
              );
              for (let i = 0; i < kids.length; i++)
                for (let j = i + 1; j < kids.length; j++) {
                  const a = kids[i].getBoundingClientRect(),
                    c = kids[j].getBoundingClientRect(),
                    ox = Math.min(a.right, c.right) - Math.max(a.left, c.left),
                    oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
                  if (ox > 2 && oy > 2) out.overlap.push(name(kids[i]) + ' × ' + name(kids[j]));
                }
            }
            if (mob)
              // inline words and links in a sentence (tap-to-define terms, record links) are exempt, as WCAG exempts inline links
              for (const e of body.querySelectorAll('button, a, input, select, [tabindex]')) {
                if (e.matches('.term, .rec-link')) continue;
                const r = e.getBoundingClientRect();
                if (vis(e) && (Math.round(r.width) < 44 || Math.round(r.height) < 44))
                  out.small.push(`${name(e)} ${Math.round(r.width)}×${Math.round(r.height)}`);
              }
            return out;
          },
          [app, tab, mob]
        );
        for (const k of Object.keys(found)) for (const x of r[k]) found[k].push(`${app}/${tab || 'drill'}/${st}: ${x}`);
      }
      if (st === 'drill')
        await p.evaluate(app => {
          const e = [...windows.get(app).querySelectorAll('button')].find(b =>
            [...b.attributes].some(a => /^data-.*drill-end$/.test(a.name))
          );
          e?.click();
        }, app);
    }
  }
  // the same finding in several states is one finding: keep the first
  const uniq = l => [...new Map(l.map(x => [x.replace(/\/(duty|incident|evac|lockdown|drill):/, ':'), x])).values()];
  // a small target is one finding per station, whatever tab or state it showed in
  const uniqApp = l => [...new Map(l.map(x => [x.replace(/\/[^:]*:/, ':'), x])).values()];
  const res = {
    size: `${w}x${h}`,
    screens: seen,
    errs: [...new Set(errs)],
    scroll: uniq(found.scroll),
    overlap: uniq(found.overlap),
    small: uniqApp(found.small)
  };
  console.log(JSON.stringify(res, null, 1));
  if (seen < 60 || res.errs.length || res.scroll.length || res.overlap.length || res.small.length) process.exitCode = 1;
  await b.close();
})();
