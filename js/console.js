// Desktop window frame ("console layout"), desktop only; on the phone, js/phone.js handles windows.
// Every app window gets the same frame: a toolbar row (where you are, Refresh, Help), a section
// sidebar when the app has sections, the content, and a status line. Records open as tabs in one
// reader window; "Pop out" takes a record into its own window.
// Loaded after js/phone.js and before js/app.js. It wraps afterRender here, and wraps focus,
// closeWindow and renderTasks once the page has loaded (they are declared in js/app.js).

// Windows that keep their own layout: records, messages and photos, and the small tool windows.
const CONSOLE_SKIP = /^(file|msg|photo):|^(terminal|ai|rumors|notifications|search)$/;
// Apps whose content can be redrawn from content(id) without losing anything.
const REFRESHABLE = new Set([
  'doors',
  'radar',
  'site',
  'out',
  'cmd',
  'kes',
  'closure',
  'brief',
  'people',
  'accesslog',
  'security',
  'casefile',
  'mission',
  'vault',
  'archive',
  'guide',
  'hardware',
  'network',
  'server',
  'board',
  'satellite',
  'tech',
  'imagery',
  'signals',
  'comms',
  'taskman',
  'recycle'
]);
// Apps that already draw their own section list.
const OWN_NAV = new Set(['guide', 'explorer']);

const appKey = id => String(id).split(':')[0];
const groupOf = id => {
  const g = (typeof appGroups !== 'undefined' ? appGroups : []).find(([, ids]) => ids.includes(appKey(id)));
  return g ? g[0] : 'WORKSTATION';
};

// ---------- the frame ----------
function consoleRender(w) {
  if (!w || isPhone()) return;
  const id = w.dataset.id;
  if (/^file:/.test(id)) {
    deckAdopt(w);
    recordStatus(w);
    return;
  }
  if (CONSOLE_SKIP.test(id)) return;
  const body = w.querySelector('.body'),
    k = appKey(id);
  w.classList.add('console');
  // sections: the app's own tabs, the archive's directories, or the headings on the page
  let secs = '',
    info = '';
  const tabs = body.querySelector('.apptabs');
  if (tabs) {
    const m = tabs.querySelector('.muted');
    info = m ? m.textContent.trim() : '';
    secs = [...tabs.querySelectorAll('button')]
      .map(b => {
        b.classList.add('ws-sec');
        return b.outerHTML;
      })
      .join('');
    tabs.remove();
  } else if (k === 'archive') {
    const sel = body.querySelector('#archiveFolder');
    if (sel) {
      const cur = sel.value;
      secs = [...sel.options]
        .map(o => {
          const n = o.value ? data.filter(f => f.folder === o.value).length : data.length;
          return `<button class="ws-sec${o.value === cur ? ' on' : ''}" data-wfolder="${esc(o.value)}">${esc(o.value ? o.textContent : 'All records')}<small>${n}</small></button>`;
        })
        .join('');
    }
  } else if (!OWN_NAV.has(k)) {
    const hs = [...body.querySelectorAll('h3')].filter(h => h.textContent.trim() && !h.closest('.doc'));
    if (hs.length >= 3) {
      hs.forEach((h, i) => (h.dataset.wsec = i));
      secs = hs
        .map(
          (h, i) =>
            `<button class="ws-sec ws-jump${i ? '' : ' on'}" data-wjump="${i}">${esc(h.textContent.trim())}</button>`
        )
        .join('');
    }
  }
  // the status line takes over the app's own status bar
  const sb = body.querySelector('.statusbar');
  if (sb && !info) info = sb.textContent.replace(/\s+/g, ' ').trim();
  if (!info) info = statusFor(k);
  const title = (apps[k] || [w.dataset.title])[0],
    icon = (apps[k] || [0, w.dataset.icon])[1];
  // toolbar row
  let tools = w.querySelector(':scope>.w-tools');
  if (!tools) {
    w.querySelector('.titlebar').insertAdjacentHTML('afterend', '<div class="w-tools"></div>');
    tools = w.querySelector(':scope>.w-tools');
  }
  tools.innerHTML = `<span class="wt-crumb"><small>${esc(groupOf(id))}</small><i>›</i><b>${esc(title)}</b><i class="wt-sep">›</i><span class="wt-sec"></span></span><span class="wt-sp"></span>${REFRESHABLE.has(k) ? '<button data-wact="refresh" title="Redraw with the latest data">↻ Refresh</button>' : ''}<button data-wact="help" title="What this app is for">? Help</button>`;
  // section sidebar
  let side = w.querySelector(':scope>.w-side');
  if (secs) {
    if (!side) {
      body.insertAdjacentHTML('beforebegin', '<nav class="w-side" aria-label="Sections"></nav>');
      side = w.querySelector(':scope>.w-side');
    }
    side.innerHTML = `<div class="ws-head">${img(icon)}<div><b>${esc(title)}</b><small>${esc(groupOf(id))}</small></div></div><div class="ws-list">${secs}</div><div class="ws-foot"><button data-wact="help">Handbook ›</button></div>`;
    w.classList.add('has-side');
  } else if (side) {
    side.remove();
    w.classList.remove('has-side');
  }
  // status line
  let st = w.querySelector(':scope>.w-status');
  if (!st) {
    w.querySelector('.winfoot').insertAdjacentHTML('beforebegin', '<div class="w-status"></div>');
    st = w.querySelector(':scope>.w-status');
  }
  st.innerHTML = `<i class="ws-dot"></i><span class="ws-text">${esc(info)}</span><span class="ws-right">SYNC ${esc(time())}</span>`;
  crumb(w);
  watchSize(w);
}
// one line of state for apps that have no status bar of their own
function statusFor(k) {
  try {
    if (k === 'vault') return `${stage()} of ${sealed.length} sealed records restored`;
    if (k === 'board')
      return `${progress.pins.length} pinned · ${progress.links.length} links · ${progress.theories.length} theories`;
    if (k === 'casefile') return `${progress.finds.length} findings · ${readInRules().length} read-ins`;
    if (k === 'mission')
      return `${stage()} of ${sealed.length} sealed records restored · ${progress.seen.length} records read`;
    if (k === 'comms') return `${inbox().filter(m => !isRead(m.key)).length} unread · ${inbox().length} messages`;
    if (k === 'watch' && typeof condition === 'function') {
      const [c, n] = condition();
      return `Watch condition ${c} ${n}`;
    }
    if (k === 'network') return isolated ? 'Air-gapped: external fabric links down' : 'Black fabric online';
    if (k === 'settings') return 'Settings are saved in this browser';
  } catch (e) {}
  return 'Ready';
}
function crumb(w) {
  const on = w.querySelector('.w-side .ws-sec.on'),
    s = w.querySelector('.wt-sec');
  if (s) {
    s.textContent = on ? on.childNodes[0].textContent.trim() : '';
    w.querySelector('.wt-sep').hidden = !on;
  }
}
// narrow windows put the sections in a row above the content
const sizeObs =
  typeof ResizeObserver === 'function'
    ? new ResizeObserver(es => {
        for (const e of es) e.target.classList.toggle('narrow', e.contentRect.width < 620);
      })
    : null;
function watchSize(w) {
  if (sizeObs && !w.dataset.obs) {
    w.dataset.obs = '1';
    sizeObs.observe(w);
  }
}

document.addEventListener(
  'click',
  e => {
    const a = e.target.closest('[data-wact]');
    if (a) {
      e.stopPropagation();
      const w = a.closest('.window'),
        k = appKey(w.dataset.id);
      if (a.dataset.wact === 'help') return openGuide('app:' + k);
      if (a.dataset.wact === 'refresh') {
        const b = w.querySelector('.body'),
          y = b.scrollTop;
        refreshApp(k);
        if (k === 'archive') wireArchive(w);
        w.querySelector('.body').scrollTop = y;
        toast(apps[k][0].toUpperCase() + ' / REFRESHED');
      }
      return;
    }
    const f = e.target.closest('[data-wfolder]');
    if (f) {
      e.stopPropagation();
      const w = f.closest('.window'),
        sel = w.querySelector('#archiveFolder');
      if (sel) {
        sel.value = f.dataset.wfolder;
        sel.dispatchEvent(new Event('change'));
      }
      w.querySelectorAll('[data-wfolder]').forEach(b => b.classList.toggle('on', b === f));
      crumb(w);
      return;
    }
    const j = e.target.closest('[data-wjump]');
    if (j) {
      e.stopPropagation();
      const w = j.closest('.window'),
        h = w.querySelector(`.body [data-wsec="${j.dataset.wjump}"]`),
        b = w.querySelector('.body');
      const f = h?.closest('details');
      if (f) f.open = true; // a folded section opens when you jump to it
      if (h) b.scrollTo({ top: h.offsetTop - b.offsetTop - 8, behavior: calmMotion() ? 'auto' : 'smooth' });
      w.querySelectorAll('[data-wjump]').forEach(x => x.classList.toggle('on', x === j));
      crumb(w);
    }
  },
  true
);
// the heading list follows the scroll
document.addEventListener(
  'scroll',
  e => {
    const b = e.target;
    if (isPhone() || !b.classList || !b.classList.contains('body')) return;
    const w = b.closest('.window.has-side');
    if (!w) return;
    const js = w.querySelectorAll('[data-wjump]');
    if (!js.length) return;
    let cur = 0;
    b.querySelectorAll('[data-wsec]').forEach(h => {
      if (h.offsetTop - b.offsetTop - 40 <= b.scrollTop) cur = +h.dataset.wsec;
    });
    if (b.scrollTop + b.clientHeight >= b.scrollHeight - 4) cur = js.length - 1;
    js.forEach(x => x.classList.toggle('on', +x.dataset.wjump === cur));
    crumb(w);
  },
  true
);

// ---------- record tabs ----------
let tabSeq = 0;
const deck = () => [...windows.values()].filter(x => x.dataset.deck);
const shownTab = () => deck().find(x => !x.classList.contains('tab-off'));
function copyGeom(a, b) {
  for (const p of ['left', 'top', 'width', 'height']) b.style[p] = a.style[p];
  b.classList.toggle('max', a.classList.contains('max'));
}
function deckAdopt(w) {
  if (w.dataset.deck || w.dataset.solo) return renderDeck();
  const cur = shownTab();
  w.dataset.deck = '1';
  w.dataset.tabn = ++tabSeq;
  if (cur && cur !== w) copyGeom(cur, w);
  showTab(w);
}
function showTab(w) {
  for (const x of deck()) x.classList.toggle('tab-off', x !== w);
  renderDeck();
}
function renderDeck() {
  const list = deck().sort((a, b) => a.dataset.tabn - b.dataset.tabn);
  const html = list
    .map(x => {
      const rid = x.dataset.id.slice(5),
        f = typeof findFile === 'function' ? findFile(rid) : null,
        c = (x.querySelector('.wf-cls')?.className.match(/cls-(\w+)/) || [])[1] || 'ts';
      return `<button class="wtab${x.classList.contains('tab-off') ? '' : ' on'}" data-wtab="${esc(x.dataset.id)}" title="${esc(rid + ' · ' + (f ? f.title : x.dataset.title))}"><i class="wt-c cls-${c}"></i><b>${esc(rid)}</b><span>${esc(f ? f.title : x.dataset.title)}</span><em data-wtabx="${esc(x.dataset.id)}" aria-label="Close tab">×</em></button>`;
    })
    .join('');
  for (const x of list) {
    let t = x.querySelector(':scope>.w-tabs');
    if (!t) {
      x.querySelector('.titlebar').insertAdjacentHTML('afterend', '<div class="w-tabs" role="tablist"></div>');
      t = x.querySelector(':scope>.w-tabs');
    }
    const h = `<div class="wtab-list">${html}</div><span class="wtab-n">${list.length} OPEN</span><button class="wtab-pop" data-wtabpop="${esc(x.dataset.id)}" title="Open this record in its own window">⧉ Pop out</button>`;
    if (t.dataset.h !== h) {
      t.dataset.h = h;
      t.innerHTML = h;
      const on = t.querySelector('.wtab.on');
      if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }
  if (typeof renderTasks === 'function' && !renderDeck.busy) {
    renderDeck.busy = true;
    renderTasks();
    renderDeck.busy = false;
  }
}
function recordStatus(w) {
  if (w.querySelector(':scope>.w-status')) return;
  const rid = w.dataset.id.slice(5),
    f = findFile(rid);
  if (!f) return;
  const refs = (crossLinks[f.id] || f.related || []).filter(r => findFile(r)).length,
    [type] = docType(f);
  w.querySelector('.winfoot').insertAdjacentHTML(
    'beforebegin',
    `<div class="w-status"><i class="ws-dot"></i><span class="ws-text">${esc(rid)} · ${esc(type)} · ${esc(f.folder.replaceAll('_', ' '))} · ${refs} cross-reference${refs === 1 ? '' : 's'}</span><span class="ws-right">FILED ${esc(f.date || '')}</span></div>`
  );
}
function popOut(w) {
  if (!w || !w.dataset.deck) return;
  const rest = deck().filter(x => x !== w);
  delete w.dataset.deck;
  w.dataset.solo = '1';
  w.querySelector(':scope>.w-tabs')?.remove();
  w.classList.remove('tab-off', 'max');
  const l = parseInt(w.style.left) || 40,
    t = parseInt(w.style.top) || 40;
  w.style.left = Math.min(l + 34, desk.clientWidth - 200) + 'px';
  w.style.top = Math.min(t + 30, desk.clientHeight - 120) + 'px';
  if (rest.length) {
    const nx = rest.sort((a, b) => b.dataset.tabn - a.dataset.tabn)[0];
    showTab(nx);
  }
  renderDeck();
  focus(w);
}
document.addEventListener(
  'click',
  e => {
    const x = e.target.closest('[data-wtabx]');
    if (x) {
      e.stopPropagation();
      const w = windows.get(x.dataset.wtabx);
      if (w) closeWindow(w);
      return;
    }
    const p = e.target.closest('[data-wtabpop]');
    if (p) {
      e.stopPropagation();
      popOut(windows.get(p.dataset.wtabpop));
      return;
    }
    const t = e.target.closest('[data-wtab]');
    if (t) {
      e.stopPropagation();
      const w = windows.get(t.dataset.wtab);
      if (w) focus(w);
    }
  },
  true
);
// middle-click closes a tab
document.addEventListener('auxclick', e => {
  const t = e.button === 1 && e.target.closest('[data-wtab]');
  if (!t) return;
  e.preventDefault();
  const w = windows.get(t.dataset.wtab);
  if (w) closeWindow(w);
});

// ---------- hooks ----------
if (typeof afterRender === 'function') {
  const ar = afterRender;
  afterRender = function (w) {
    ar(w);
    consoleRender(w);
  };
}
window.addEventListener('load', () => {
  const fo = focus;
  focus = function (w) {
    if (w && !isPhone() && w.dataset.deck && w.classList.contains('tab-off')) {
      const cur = shownTab();
      if (cur && cur !== w) copyGeom(cur, w);
      w.classList.remove('min');
      showTab(w);
    }
    fo(w);
  };
  const cl = closeWindow;
  closeWindow = function (w) {
    if (w && !isPhone() && w.dataset.deck && !w.classList.contains('tab-off')) {
      const rest = deck()
        .filter(x => x !== w)
        .sort((a, b) => b.dataset.tabn - a.dataset.tabn);
      if (rest.length) {
        const nx = rest[0];
        copyGeom(w, nx);
        nx.style.zIndex = w.style.zIndex;
        nx.classList.remove('tab-off');
        if (w.classList.contains('min')) nx.classList.add('min');
      }
    }
    if (w) delete w.dataset.deck;
    cl(w);
    renderDeck();
  };
  // hidden tabs stay off the taskbar; the reader shows how many records it holds
  const rt = renderTasks;
  renderTasks = function () {
    rt();
    if (isPhone()) return;
    const n = deck().length;
    document.querySelectorAll('#running [data-task]').forEach(b => {
      const w = windows.get(b.dataset.task);
      if (!w) return;
      if (w.classList.contains('tab-off')) b.remove();
      else if (w.dataset.deck && n > 1) {
        const sp = b.querySelector('span');
        if (sp) sp.textContent = `Records (${n})`;
        b.title = `Record reader: ${n} records open`;
      }
    });
  };
  // switching between phone and desktop layouts redraws open windows in the new layout
  phoneMQ.addEventListener?.('change', () => {
    for (const w of windows.values()) {
      w.querySelectorAll(':scope>.w-tools,:scope>.w-side,:scope>.w-status,:scope>.w-tabs,:scope>.tabbar').forEach(x =>
        x.remove()
      );
      w.classList.remove('tab-off', 'console', 'has-side', 'narrow', 'has-tabbar');
      delete w.dataset.deck;
      const k = appKey(w.dataset.id);
      if (apps[k] && k !== 'explorer' && !CONSOLE_SKIP.test(w.dataset.id)) {
        refreshApp(k);
        if (k === 'archive') wireArchive(w);
      } else afterRender(w);
    }
    renderTasks();
  });
  for (const w of windows.values()) consoleRender(w);
});
