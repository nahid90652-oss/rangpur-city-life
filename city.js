// 250 m chunks, built only when near the camera and disposed when far.
import * as THREE from './three.module.min.js';
import { project } from './geo.js';
export const SIZE = 250;
const WIDTH = { trunk: 14, primary: 12, secondary: 10, tertiary: 8, residential: 6, unclassified: 6, service: 4, footway: 2, path: 2, track: 3 };
const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const xz = p => { const [x, y] = project(p); return [x, -y]; };
const key = (x, z) => `${Math.floor(x / SIZE)},${Math.floor(z / SIZE)}`;
function heightOf(t, id) {
  const h = parseFloat(t.height), l = parseFloat(t['building:levels']);
  if (h > 0) return { h, real: true };
  if (l > 0) return { h: l * 3, real: true }; // 3 m per mapped floor
  return { h: 4 + (id % 3) * 2, real: false }; // estimate
}
function mesh(pos, col) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere(); // used for frustum culling
  return new THREE.Mesh(g, material);
}
export function createCity(data, scene) {
  const chunks = new Map(), roads = new Map(), loaded = new Map(), count = { roads: 0, buildings: 0, realHeights: 0 };
  const add = (map, k, v) => { if (!map.has(k)) map.set(k, []); map.get(k).push(v); };
  const building = (t, id, g) => {
    if (!g || g.length < 4 || g[0].lat !== g[g.length - 1].lat || g[0].lon !== g[g.length - 1].lon) return;
    const h = heightOf(t, id); count.buildings++; if (h.real) count.realHeights++;
    add(chunks, key(...xz(g[0])), { g, ...h });
  };
  for (const e of data.elements) {
    const t = e.tags || {};
    if (t.building && t.building !== 'no') {
      if (e.type === 'way') building(t, e.id, e.geometry);
      else for (const m of e.members || []) if (m.role === 'outer') building(t, e.id, m.geometry);
      continue;
    }
    const kind = t.railway === 'rail' ? 'rail' : t.highway?.replace('_link', '');
    if (e.type !== 'way' || !kind || !e.geometry || /^(proposed|construction|abandoned|razed|platform)$/.test(kind)) continue;
    if (t.highway) count.roads++;
    for (let i = 1; i < e.geometry.length; i++) {
      const a = xz(e.geometry[i - 1]), b = xz(e.geometry[i]);
      add(roads, key(...a), { a, b, w: (WIDTH[kind] || 4) / 2, rail: kind === 'rail' });
    }
  }
  const root = new THREE.Group(); scene.add(root);
  for (const list of roads.values()) {
    const pos = [], col = [];
    const quad = (a, b, half, y, c) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * half, nz = (b[0] - a[0]) / l * half;
      for (const [p, s] of [[a, 1], [a, -1], [b, 1], [b, 1], [a, -1], [b, -1]]) { pos.push(p[0] + nx * s, y, p[1] + nz * s); col.push(c, c, c); }
    };
    // square caps (extended by half a width) close the gaps at real junctions
    for (const s of list) {
      const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1, ux = (s.b[0] - s.a[0]) / l * s.w, uz = (s.b[1] - s.a[1]) / l * s.w;
      quad([s.a[0] - ux / 2, s.a[1] - uz / 2], [s.b[0] + ux / 2, s.b[1] + uz / 2], s.w, s.rail ? .5 : .3, s.rail ? .03 : .09);
      if (s.w >= 4 && !s.rail) for (let d = 2; d < l - 3; d += 9) { // centre dashes on wider roads
        const at = k => [s.a[0] + ux / s.w * k, s.a[1] + uz / s.w * k]; quad(at(d), at(d + 3), .15, .45, .8);
      }
    }
    root.add(mesh(pos, col));
  }
  function build(list, detail) {
    const pos = [], col = [];
    const v = (x, y, z, c, f) => { pos.push(x, y, z); col.push(c[0] * f, c[1] * f, c[2] * f); };
    for (const b of list) {
      const p = b.g.slice(0, -1).map(q => new THREE.Vector2(...xz(q))), c = b.real ? [.62, .4, .22] : [.45, .45, .43];
      const top = detail ? b.h : .2;
      for (const t of THREE.ShapeUtils.triangulateShape(p, [])) for (const i of t) v(p[i].x, top, p[i].y, c, detail ? 1 : .85);
      if (detail) p.forEach((a, i) => {
        const n = p[(i + 1) % p.length], f = .5 + .25 * Math.abs(n.x - a.x) / (a.distanceTo(n) || 1);
        v(a.x, 0, a.y, c, f); v(n.x, 0, n.y, c, f); v(n.x, top, n.y, c, f); v(a.x, 0, a.y, c, f); v(n.x, top, n.y, c, f); v(a.x, top, a.y, c, f);
      });
    }
    return mesh(pos, col);
  }
  const drop = k => { const c = loaded.get(k); root.remove(c.mesh); c.mesh.geometry.dispose(); loaded.delete(k); };
  // Builds at most a few chunks per frame so the screen does not freeze.
  function update(x, z, near, far) {
    const want = [];
    const r = Math.ceil(far / SIZE), cx = Math.floor(x / SIZE), cz = Math.floor(z / SIZE), keep = new Set();
    for (let i = cx - r; i <= cx + r; i++) for (let j = cz - r; j <= cz + r; j++) {
      const k = `${i},${j}`, d = Math.hypot((i + .5) * SIZE - x, (j + .5) * SIZE - z);
      if (!chunks.has(k) || d > far + SIZE / 2) continue;
      keep.add(k); const detail = d <= near + SIZE / 2;
      if (loaded.get(k)?.detail !== detail) want.push({ k, d, detail });
    }
    for (const k of loaded.keys()) if (!keep.has(k)) drop(k);
    want.sort((a, b) => a.d - b.d);
    const start = performance.now();
    for (const w of want) {
      if (loaded.has(w.k)) drop(w.k);
      const m = build(chunks.get(w.k), w.detail); root.add(m); loaded.set(w.k, { mesh: m, detail: w.detail });
      if (performance.now() - start > 6) break;
    }
    return loaded.size;
  }
  const dispose = () => { for (const k of [...loaded.keys()]) drop(k); root.traverse(o => o.geometry?.dispose()); scene.remove(root); };
  return { update, dispose, count };
}
