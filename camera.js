// Orbit camera around a ground point. The same point can later follow a player.
export function createCamera(camera, el) {
  const goal = { x: 0, z: 0, yaw: 0, pitch: .8, dist: 250 }, now = { ...goal }, pts = new Map();
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const zoom = f => goal.dist = clamp(goal.dist * f, 30, 900);
  const state = () => { const [a, b = a] = [...pts.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), r: Math.atan2(b.y - a.y, b.x - a.x) }; };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const a = state(); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const b = state();
    if (pts.size === 1) {
      const k = goal.dist / innerHeight, dx = (b.x - a.x) * k, dy = (b.y - a.y) * k, c = Math.cos(goal.yaw), s = Math.sin(goal.yaw);
      goal.x -= dx * c + dy * s; goal.z -= -dx * s + dy * c;
    } else if (a.d && b.d) {
      zoom(a.d / b.d);
      goal.yaw += Math.atan2(Math.sin(b.r - a.r), Math.cos(b.r - a.r));
      goal.pitch = clamp(goal.pitch + (b.y - a.y) * .004, .2, 1.45);
    }
  });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => pts.delete(e.pointerId));
  function update() {
    for (const k in now) now[k] += (goal[k] - now[k]) * .25;
    const flat = Math.cos(now.pitch) * now.dist;
    camera.position.set(now.x + Math.sin(now.yaw) * flat, Math.sin(now.pitch) * now.dist, now.z + Math.cos(now.yaw) * flat);
    camera.lookAt(now.x, 0, now.z);
  }
  return { goal, zoom, update };
}
