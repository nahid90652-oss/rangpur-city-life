import { BBOX, WIDE, SERVERS } from './config.js';
const KEY = 'rangpur.json', STORE = 'city3d-data';
const QUERY = `[out:json][timeout:90][maxsize:268435456];(way[highway](${BBOX});way[railway=rail](${BBOX});way[building](${BBOX});relation[building](${BBOX});nw[name](${BBOX});nwr[amenity~"^(school|college|university|marketplace)$"](${WIDE});nwr[historic](${WIDE});nwr[tourism=museum](${WIDE});nwr[name~"Banker|ব্যাংকার|Tajhat|তাজহাট|RMC|আর ?এম ?সি|Medical|মেডিকেল|Zill|জিলা স্কুল|জেলা স্কুল|City Corporation|সিটি ক|Super ?Market|সুপার ?মার্কেট|ectorate|কালেক্টরেট|Lalba|লালবাগ|Modern|মডার্ন|মডান",i](${WIDE}););out geom;`;
function parse(text) {
  let j;
  try { j = JSON.parse(text); } catch { throw new Error('The answer was not valid map data (cut off, or an error page).'); }
  if (!Array.isArray(j?.elements)) throw new Error('This is not an Overpass map file.');
  if (j.remark) throw new Error('Incomplete result: ' + j.remark);
  if (!j.elements.some(e => e.tags?.highway && e.geometry)) throw new Error('No roads with coordinates in this data.');
  return j;
}
// opened = the person chose this file, so a published map must not replace it by itself.
export async function keep(text, opened) {
  try { await (await caches.open(STORE)).put(KEY, new Response(text, { headers: opened ? { 'x-opened': '1' } : {} })); return true; } catch { return false; }
}
export async function loadSaved() {
  try { // this app's own copy first, then (read only) the map saved by the Phase 1 site
    const hit = await (await caches.open(STORE)).match(KEY) || await (await caches.open('rangpur-data')).match(KEY);
    if (hit) return { json: parse(await hit.text()), opened: hit.headers.has('x-opened') };
  } catch {}
  return null;
}
// The rangpur.json uploaded next to the app, if there is one.
export async function loadPublished() {
  try {
    const r = await fetch(KEY, { cache: 'no-cache' });
    if (!r.ok) return null;
    const text = await r.text();
    return { text, json: parse(text) };
  } catch { return null; }
}
const stamp = j => j.osm3s?.timestamp_osm_base || '';
export const isNewer = (a, b) => stamp(a) > stamp(b);
async function request(url, say, label) {
  const stop = new AbortController(), start = Date.now();
  let timer, bytes = 0;
  const wait = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), window.TIMEOUT_MS || 120000); };
  const report = () => say(`${label}: ${bytes ? `receiving ${(bytes / 1048576).toFixed(1)} MB` : 'waiting for the server'} (${Math.round((Date.now() - start) / 1000)} s)`);
  const tick = setInterval(report, 1000);
  try {
    report(); wait();
    const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: QUERY }), referrerPolicy: 'strict-origin-when-cross-origin', signal: stop.signal });
    if (!r.ok) {
      const why = { 406: 'request refused', 429: 'too many requests, wait a few minutes', 504: 'server too busy' }[r.status];
      throw new Error(`Server error ${r.status}${why ? ` (${why})` : ''}.`);
    }
    const reader = r.body.getReader(), decoder = new TextDecoder();
    let text = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      wait(); bytes += value.length; text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('No response in time.');
    if (e instanceof TypeError) throw new Error('Connection failed or was blocked.');
    throw e;
  } finally { clearInterval(tick); clearTimeout(timer); }
}
export async function download(say, current) {
  const errors = [];
  for (const [i, url] of SERVERS.entries()) {
    const host = new URL(url).hostname;
    if (!navigator.onLine) throw new Error('The phone is offline.');
    try {
      const text = await request(url, say, `Server ${i + 1} of ${SERVERS.length}`);
      say('Checking the data…');
      const json = parse(text);
      if (current && isNewer(current, json)) throw new Error('Its data is older than your map, so it was not used.');
      return { json, saved: await keep(text) };
    } catch (e) { errors.push(`${host}: ${e.message}`); }
  }
  throw new Error(errors.join(' | '));
}
export async function readFile(file) {
  const text = await file.text(), json = parse(text);
  return { json, saved: await keep(text, true) };
}
