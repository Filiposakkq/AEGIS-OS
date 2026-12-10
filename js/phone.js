// Secure handset (phone layout only): native-style app screens, gestures and the app switcher,
// the notification shade, and lock-screen extras (notifications, badge scan, face unlock).
// Everything here checks isPhone() and leaves the desktop alone.
// Loaded before js/app.js; makeWindow() and refreshApp() call afterRender(w) after drawing a window.

const SHEET_RE = /^(file|msg|photo):/;
// After a window is drawn or redrawn: jargon underlines (both layouts), then large title, bottom tab bar, record sheets.
function afterRender(w) {
  if (w && typeof markTerms === 'function') markTerms(w);
  if (!w || !isPhone()) return;
  const body = w.querySelector('.body');
  w.classList.toggle('bigtitle', !!body.querySelector(':scope>.pad>h2, :scope>.pad>.label+h2'));
  w.classList.toggle('sheet', SHEET_RE.test(w.dataset.id));
  if (w.classList.contains('sheet') && !w.querySelector('.grab'))
    w.querySelector('.titlebar').insertAdjacentHTML('afterbegin', '<i class="grab" aria-hidden="true"></i>');
  // tabs inside the app become a bottom tab bar
  const tabs = body.querySelector('.apptabs');
  let bar = w.querySelector(':scope>.tabbar');
  if (tabs) {
    if (!bar) {
      w.insertAdjacentHTML('beforeend', '<nav class="tabbar"></nav>');
      bar = w.querySelector(':scope>.tabbar');
    }
    bar.innerHTML = [...tabs.querySelectorAll('button')].map(b => b.outerHTML).join('');
    tabs.remove();
    w.classList.add('has-tabbar');
  } else if (bar) {
    bar.remove();
    w.classList.remove('has-tabbar');
  }
  w.classList.toggle('scrolled', body.scrollTop > 40);
}
document.addEventListener(
  'scroll',
  e => {
    const b = e.target;
    if (!isPhone() || !b.classList || !b.classList.contains('body')) return;
    const w = b.closest('.window');
    if (w) w.classList.toggle('scrolled', b.scrollTop > 40);
  },
  true
);

// ---------- gestures ----------
let gest = null;
document.addEventListener(
  'touchstart',
  e => {
    if (!isPhone() || e.touches.length !== 1) return;
    const t = e.touches[0],
      w = e.target.closest('.window.active');
    if (w && t.clientX < 24) {
      gest = { k: 'back', w, x: t.clientX, y: t.clientY };
      return;
    }
    if (w && w.classList.contains('sheet') && e.target.closest('.titlebar') && !e.target.closest('button')) {
      gest = { k: 'sheet', w, x: t.clientX, y: t.clientY };
      return;
    }
    if (e.target.closest('#homeBar')) {
      gest = { k: 'home', x: t.clientX, y: t.clientY };
      return;
    }
    if (e.target.closest('#phoneBar')) {
      gest = { k: 'shade', x: t.clientX, y: t.clientY };
      return;
    }
    const card = e.target.closest('.sw-card');
    if (card) {
      gest = { k: 'card', card, x: t.clientX, y: t.clientY };
      return;
    }
  },
  { passive: true }
);
document.addEventListener(
  'touchmove',
  e => {
    if (!gest) return;
    const t = e.touches[0],
      dx = t.clientX - gest.x,
      dy = t.clientY - gest.y;
    gest.dx = dx;
    gest.dy = dy;
    if (gest.k === 'back' && dx > 0) {
      gest.w.style.transition = 'none';
      gest.w.style.transform = `translateX(${dx}px)`;
      gest.w.style.boxShadow = '-12px 0 30px #000a';
    }
    if (gest.k === 'sheet' && dy > 0) {
      gest.w.style.transition = 'none';
      gest.w.style.transform = `translateY(${dy}px)`;
    }
    if (gest.k === 'card' && dy < 0) {
      gest.card.style.transform = `translateY(${dy}px)`;
      gest.card.style.opacity = String(1 + dy / 300);
    }
  },
  { passive: true }
);
document.addEventListener('touchend', () => {
  if (!gest) return;
  const g = gest;
  gest = null;
  const dx = g.dx || 0,
    dy = g.dy || 0;
  if (g.k === 'back' || g.k === 'sheet') {
    const far = g.k === 'back' ? dx > 90 : dy > 110;
    g.w.style.transition = 'transform .2s ease';
    g.w.style.transform = far ? (g.k === 'back' ? 'translateX(100%)' : 'translateY(100%)') : '';
    setTimeout(() => {
      g.w.style.transition = '';
      g.w.style.boxShadow = '';
      if (far) {
        g.w.style.transform = '';
        closeWindow(g.w);
      }
    }, 200);
  }
  if (g.k === 'home' && dy < -40) {
    openSwitcher();
    g.cancelTap = true;
    swipedHome = Date.now();
  }
  if (g.k === 'shade' && dy > 36) {
    openShade();
    swipedShade = Date.now();
  }
  if (g.k === 'card') {
    if (dy < -90) {
      const id = g.card.dataset.win;
      g.card.classList.add('gone');
      setTimeout(() => {
        const w = windows.get(id);
        if (w) closeWindow(w);
        renderSwitcher();
      }, 180);
    } else {
      g.card.style.transform = '';
      g.card.style.opacity = '';
    }
  }
});
let swipedHome = 0,
  swipedShade = 0;
// a swipe on the home bar or status bar must not also count as a tap
document.addEventListener(
  'click',
  e => {
    if (e.target.closest('#homeBar') && Date.now() - swipedHome < 500) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
    if (e.target.closest('#phoneBar') && Date.now() - swipedShade < 500) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  },
  true
);

// ---------- app switcher ----------
function openSwitcher() {
  if (typeof hideMenus === 'function') hideMenus();
  let s = document.getElementById('switcher');
  if (!s) {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div id="switcher" class="switcher" role="dialog" aria-label="Open apps"></div>'
    );
    s = document.getElementById('switcher');
  }
  renderSwitcher();
  s.classList.add('open');
}
function closeSwitcher() {
  document.getElementById('switcher')?.classList.remove('open');
}
function renderSwitcher() {
  const s = document.getElementById('switcher');
  if (!s) return;
  const list = [...windows.values()].sort((a, b) => +b.style.zIndex - +a.style.zIndex);
  s.innerHTML = `<div class="sw-head"><b>OPEN APPS</b><span>${list.length} running · swipe a card up to close</span>${list.length ? '<button data-sw="all">Close all</button>' : ''}</div>
 <div class="sw-cards">${
   list
     .map(w => {
       const f = w.querySelector('.wf-cls');
       return `<div class="sw-card" data-win="${esc(w.dataset.id)}"><div class="sw-top">${img(w.dataset.icon)}<b>${esc(w.dataset.title)}</b><button data-swclose="${esc(w.dataset.id)}" aria-label="Close">×</button></div>${f ? `<div class="sw-cls ${f.className.replace('wf-cls', '')}">${esc(f.textContent)}</div>` : ''}<button class="sw-prev" data-swopen="${esc(w.dataset.id)}" aria-label="Open ${esc(w.dataset.title)}">${swPreview(w)}</button></div>`;
     })
     .join('') || '<p class="sw-empty">No apps open.</p>'
 }</div>
 <button class="sw-done" data-sw="home">Home</button>`;
}
// a light preview: the first photo in the window and the start of its text
function swPreview(w) {
  const b = w.querySelector('.body'),
    ph = [...b.querySelectorAll('img')].find(i => !i.src.startsWith('data:')),
    h = b.querySelector('h1,h2'),
    t = (b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 420);
  return `${ph ? `<span class="sw-img" style="background-image:url('${ph.getAttribute('src')}')"></span>` : ''}<span class="sw-text">${h ? `<b>${esc(h.textContent)}</b>` : ''}${esc(t)}</span>`;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-swopen],[data-swclose],[data-sw]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.swopen) {
      const w = windows.get(b.dataset.swopen);
      closeSwitcher();
      if (w) focus(w);
      return;
    }
    if (b.dataset.swclose) {
      const w = windows.get(b.dataset.swclose);
      if (w) closeWindow(w);
      renderSwitcher();
      return;
    }
    if (b.dataset.sw === 'all') {
      for (const w of [...windows.values()]) closeWindow(w);
      renderSwitcher();
      return;
    }
    if (b.dataset.sw === 'home') {
      closeSwitcher();
      if (typeof goHome === 'function') goHome();
    }
  },
  true
);

// ---------- notification shade (pull down from the status bar) ----------
function openShade() {
  if (typeof renderQuick !== 'function') return;
  if (typeof hideMenus === 'function') hideMenus();
  renderQuick();
  document.getElementById('quick').classList.add('open');
}
function shadeNotes() {
  const list = (typeof notes !== 'undefined' ? notes : []).slice(0, 12);
  return `<div class="qs-notes"><div class="qs-nh"><b>NOTIFICATIONS</b>${list.length ? '<button data-qs="clear">Clear</button>' : ''}</div>${list.map(n => `<div class="qs-note"><b>${esc(n.t)}</b><p>${esc(n.m)}</p><small>${esc(n.at)}</small></div>`).join('') || '<p class="muted small">No notifications.</p>'}</div>`;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-qs="clear"]');
    if (!b) return;
    e.stopPropagation();
    notes.length = 0;
    try {
      localStorage.setItem(NOTE_KEY, '[]');
    } catch (x) {}
    unseenNotes = 0;
    badge();
    renderQuick();
  },
  true
);

// ---------- lock screen ----------
function lockNotes() {
  const box = document.getElementById('lkNotes');
  if (!box) return;
  const list = (typeof notes !== 'undefined' ? notes : []).slice(0, 3);
  const html = list
    .map(n => {
      const rest = n.t.split(' / ').slice(1).join(' / '),
        // a short title like "[REVIEW]" says nothing alone: add the subject
        line = rest && n.m && rest.length < 16 ? rest + ' · ' + n.m : rest || n.m;
      return `<div class="lk-note"><div><b>${esc(n.t.split(' / ')[0])}</b><small>${esc(n.at)}</small></div><p>${esc(line)}</p></div>`;
    })
    .join('');
  if (box.dataset.h !== html) {
    box.dataset.h = html;
    box.innerHTML = html;
  }
}
function bioScan() {
  const b = document.getElementById('bioScan');
  if (!b || b.classList.contains('scanning')) return;
  b.classList.add('scanning');
  b.querySelector('span').textContent = 'Scanning…';
  setTimeout(() => {
    b.classList.remove('scanning');
    b.classList.add('ok');
    b.querySelector('span').textContent = 'Recognised: A-7742-06';
    setTimeout(() => {
      b.classList.remove('ok');
      b.querySelector('span').textContent = 'Face unlock';
      document.getElementById('unlockScreen').click();
    }, 450);
  }, 1100);
}
document.addEventListener(
  'click',
  e => {
    if (e.target.closest('#bioScan')) {
      e.stopPropagation();
      bioScan();
    }
  },
  true
);

window.addEventListener('load', () => {
  const lp = document.querySelector('.lock-phone');
  if (lp && !document.getElementById('lkNotes'))
    lp.insertAdjacentHTML('beforeend', '<div id="lkNotes" class="lk-notes"></div>');
  const kp = document.querySelector('.keypad');
  if (kp && !document.getElementById('bioScan'))
    kp.insertAdjacentHTML(
      'beforebegin',
      '<button id="bioScan" class="bio" type="button"><i></i><span>Face unlock</span></button>'
    );
  // notifications on the lock screen, and the switcher kept fresh
  setInterval(() => {
    if (!isPhone()) return;
    if (document.getElementById('lockscreen').style.display !== 'none') lockNotes();
  }, 2000);
  lockNotes();
  // the shade shows notifications under the quick settings
  if (typeof renderQuick === 'function') {
    const rq = renderQuick;
    renderQuick = function () {
      rq();
      const q = document.getElementById('quick');
      if (q && isPhone()) q.insertAdjacentHTML('beforeend', shadeNotes());
    };
  }
  for (const w of windows.values()) afterRender(w);
});

// Nothing should scroll the page itself (focus or scrollIntoView can on phones): it hides the status bar until a reload.
// Snap back only once the scroll has settled: correcting it mid-gesture fights the iPhone bounce and flickers.
let pageSnap;
addEventListener('scroll', () => {
  if (!isPhone()) return;
  clearTimeout(pageSnap);
  pageSnap = setTimeout(() => scrollY && scrollTo(0, 0), 250);
});
