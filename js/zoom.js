// Zoom and pan for the diagrams (site plan, power, radar, airfield, relay). Scroll or pinch to zoom, drag to
// move, + / − / ⟲ buttons. The view of each diagram is kept by name, so redraws keep where you were.
// A drag never counts as a click on what is under it.
const zpView = {}; // name -> { k, cx, cy }
const zpBase = {}; // name -> [x0, y0, W, H]
const ZP_MAX = 6;
function zpBox(name) {
  const [x0, y0, W, H] = zpBase[name],
    v = zpView[name] || { k: 1, cx: x0 + W / 2, cy: y0 + H / 2 },
    w = W / v.k,
    h = H / v.k;
  return `${(v.cx - w / 2).toFixed(2)} ${(v.cy - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`;
}
// attributes for a zoomable svg: data-zp and its viewBox
function zpAttrs(name, x0, y0, W, H) {
  zpBase[name] = [x0, y0, W, H];
  return `data-zp="${name}" data-zin="${(zpView[name]?.k || 1) > 1 ? 1 : 0}" viewBox="${zpBox(name)}"`;
}
const zpCtl = name =>
  `<div class="zp-ctl"><button data-zpz="${name}:1.6" title="Zoom in">+</button><button data-zpz="${name}:0.625" title="Zoom out">−</button><button data-zpr="${name}" title="Whole diagram">⟲</button></div>`;
function zpSet(name, k, cx, cy) {
  const [x0, y0, W, H] = zpBase[name];
  k = Math.max(1, Math.min(ZP_MAX, k));
  const w = W / k,
    h = H / k;
  cx = Math.max(x0 + w / 2, Math.min(x0 + W - w / 2, cx));
  cy = Math.max(y0 + h / 2, Math.min(y0 + H - h / 2, cy));
  zpView[name] = { k, cx, cy };
  const svg = document.querySelector(`svg[data-zp="${name}"]`);
  if (svg) {
    svg.setAttribute('viewBox', zpBox(name));
    svg.dataset.zin = k > 1 ? 1 : 0;
  }
}
const zpCur = name =>
  zpView[name] || { k: 1, cx: zpBase[name][0] + zpBase[name][2] / 2, cy: zpBase[name][1] + zpBase[name][3] / 2 };
// a screen point in the diagram's own units
function zpPoint(svg, x, y) {
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = new DOMPoint(x, y).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}
// zoom by f, keeping the point under (x, y) where it is
function zpZoomAt(svg, f, x, y) {
  const n = svg.dataset.zp,
    v = zpCur(n),
    p = zpPoint(svg, x, y),
    k = Math.max(1, Math.min(ZP_MAX, v.k * f)),
    r = v.k / k;
  zpSet(n, k, p.x + (v.cx - p.x) * r, p.y + (v.cy - p.y) * r);
}
addEventListener(
  'wheel',
  e => {
    const svg = e.target.closest?.('svg[data-zp]');
    // zooming out of a whole diagram scrolls the page instead
    if (!svg || (e.deltaY > 0 && zpCur(svg.dataset.zp).k <= 1)) return;
    e.preventDefault();
    zpZoomAt(svg, Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  },
  { passive: false }
);
let zpPtrs = new Map(),
  zpDrag = null,
  zpEat = false; // the click that ends a drag
addEventListener('pointerdown', e => {
  const svg = e.target.closest?.('svg[data-zp]');
  if (!svg) return;
  zpPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  zpDrag = { name: svg.dataset.zp, moved: false, d0: 0 };
  if (zpPtrs.size === 2) {
    const [a, b] = [...zpPtrs.values()];
    zpDrag.d0 = Math.hypot(a.x - b.x, a.y - b.y);
  }
});
addEventListener('pointermove', e => {
  const old = zpPtrs.get(e.pointerId);
  if (!old || !zpDrag) return;
  const svg = document.querySelector(`svg[data-zp="${zpDrag.name}"]`);
  if (!svg) return;
  const now = { x: e.clientX, y: e.clientY };
  if (zpPtrs.size === 2) {
    zpPtrs.set(e.pointerId, now);
    const [a, b] = [...zpPtrs.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y);
    if (zpDrag.d0) zpZoomAt(svg, d / zpDrag.d0, (a.x + b.x) / 2, (a.y + b.y) / 2);
    zpDrag.d0 = d;
    zpDrag.moved = true;
    return;
  }
  const dx = now.x - old.x,
    dy = now.y - old.y;
  if (!zpDrag.moved && Math.hypot(e.clientX - old.x, e.clientY - old.y) < 5) return;
  zpDrag.moved = true;
  zpPtrs.set(e.pointerId, now);
  const v = zpCur(zpDrag.name),
    r = svg.getBoundingClientRect(),
    [, , W] = zpBase[zpDrag.name],
    u = W / v.k / r.width;
  zpSet(zpDrag.name, v.k, v.cx - dx * u, v.cy - dy * u);
});
const zpEnd = e => {
  zpPtrs.delete(e.pointerId);
  if (!zpPtrs.size && zpDrag) {
    if (zpDrag.moved) zpEat = true;
    zpDrag = null;
    setTimeout(() => (zpEat = false), 0);
  }
};
addEventListener('pointerup', zpEnd);
addEventListener('pointercancel', zpEnd);
addEventListener(
  'click',
  e => {
    if (zpEat && e.target.closest?.('svg[data-zp]')) {
      e.stopPropagation();
      e.preventDefault();
      zpEat = false;
      return;
    }
    const z = e.target.closest?.('[data-zpz],[data-zpr]');
    if (!z) return;
    e.stopPropagation();
    if (z.dataset.zpr) {
      const [x0, y0, W, H] = zpBase[z.dataset.zpr];
      return zpSet(z.dataset.zpr, 1, x0 + W / 2, y0 + H / 2);
    }
    const [n, f] = z.dataset.zpz.split(':'),
      v = zpCur(n);
    zpSet(n, v.k * +f, v.cx, v.cy);
  },
  true
);
// phone: the side pane under a diagram is a bottom sheet; a tap on its handle folds it down or back up
addEventListener('click', e => {
  const a = e.target.closest?.('.sp-split > aside, .rd-split > aside');
  if (a && e.target === a && isPhone() && e.clientY - a.getBoundingClientRect().top < 22)
    document.body.classList.toggle('sheet-min');
});
