import * as THREE from './three.module.min.js';
import { project } from './geo.js';
const WIDTH = { trunk: 14, primary: 12, secondary: 10, tertiary: 8, residential: 6, unclassified: 6, service: 4, footway: 2, path: 2, track: 3 };
const COLOR = { trunk: 0xe0872f, primary: 0xe8a33d, secondary: 0xd9b92e, tertiary: 0x5f7f74 };
function mesh(pos, color, z, lines) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const M = lines ? THREE.LineBasicMaterial : THREE.MeshBasicMaterial;
  const o = new (lines ? THREE.LineSegments : THREE.Mesh)(g, new M({ color, side: THREE.DoubleSide }));
  o.position.z = z; o.frustumCulled = false; return o;
}
export function buildLayers(data) {
  const group = new THREE.Group(), buildings = [], roads = {}, lines = {}, count = { roads: 0, buildings: 0 };
  const addBuilding = geom => {
    if (!geom || geom.length < 4) return;
    const a = geom[0], z = geom[geom.length - 1];
    if (a.lat !== z.lat || a.lon !== z.lon) return; // only closed outlines
    const pts = geom.slice(0, -1).map(p => new THREE.Vector2(...project(p)));
    for (const t of THREE.ShapeUtils.triangulateShape(pts, [])) for (const i of t) buildings.push(pts[i].x, pts[i].y, 0);
    count.buildings++;
  };
  for (const e of data.elements) {
    const t = e.tags || {};
    if (t.building && t.building !== 'no') {
      if (e.type === 'way') addBuilding(e.geometry);
      else for (const m of e.members || []) if (m.role === 'outer') addBuilding(m.geometry);
      continue;
    }
    const kind = t.railway === 'rail' ? 'rail' : t.highway?.replace('_link', '');
    if (e.type !== 'way' || !kind || /^(proposed|construction|abandoned|razed|platform)$/.test(kind) || !e.geometry) continue;
    if (t.highway) count.roads++;
    const color = kind === 'rail' ? 0x222222 : COLOR[kind] || 0x7d8a84, half = (WIDTH[kind] || 4) / 2;
    const tri = roads[color] ||= [], line = lines[color] ||= [];
    for (let i = 1; i < e.geometry.length; i++) {
      const [x1, y1] = project(e.geometry[i - 1]), [x2, y2] = project(e.geometry[i]);
      const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l * half, ny = (x2 - x1) / l * half;
      line.push(x1, y1, 0, x2, y2, 0);
      tri.push(x1+nx, y1+ny, 0, x1-nx, y1-ny, 0, x2+nx, y2+ny, 0, x2+nx, y2+ny, 0, x1-nx, y1-ny, 0, x2-nx, y2-ny, 0);
    }
  }
  group.add(mesh(buildings, 0xb9a995, 0));
  for (const c in roads) group.add(mesh(roads[c], +c, 1), mesh(lines[c], +c, 2, true));
  return { group, count };
}
