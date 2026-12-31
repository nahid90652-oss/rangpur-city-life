import { CENTER } from './config.js';
const KX = 111320 * Math.cos(CENTER.lat * Math.PI / 180), KY = 110574;
export const project = p => [(p.lon - CENTER.lon) * KX, (p.lat - CENTER.lat) * KY];
export function position(e) {
  if (e.type === 'node') return project(e);
  const b = e.bounds; // ways and relations: middle of their OSM bounds
  return b ? project({ lat: (b.minlat + b.maxlat) / 2, lon: (b.minlon + b.maxlon) / 2 }) : null;
}
