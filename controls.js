// view = { x, y: map metres at screen centre, s: pixels per metre }
export function addControls(el, view, draw) {
  const pts = new Map();
  const zoom = (f, px = innerWidth / 2, py = innerHeight / 2) => {
    const s = Math.min(8, Math.max(0.03, view.s * f)), dx = px - innerWidth / 2, dy = py - innerHeight / 2;
    view.x += dx / view.s - dx / s; view.y -= dy / view.s - dy / s; view.s = s; draw();
  };
  const state = () => {
    const [a, b = a] = [...pts.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const before = state(); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const now = state();
    view.x -= (now.x - before.x) / view.s; view.y += (now.y - before.y) / view.s;
    if (before.d && now.d) zoom(now.d / before.d, now.x, now.y); else draw();
  });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => pts.delete(e.pointerId));
  el.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY); }, { passive: false });
  return zoom;
}
