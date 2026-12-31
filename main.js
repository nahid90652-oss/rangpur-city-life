import * as THREE from './three.module.min.js';
import { LANDMARKS } from './config.js';
import * as store from './data.js';
import { position } from './geo.js';
import { buildLayers } from './layers.js';
import { addControls } from './controls.js';
const $ = id => document.getElementById(id), say = t => { $('msg').textContent = t; $('status').hidden = false; };
const view = { x: 0, y: 0, s: 0.25 };
let renderer, scene, camera, layer, data, marks = [], dismissed = false, opened = false;
// Progress text must not reopen a box the person has closed.
const progress = t => { $('msg').textContent = t; if (!dismissed) $('status').hidden = false; };
function draw() {
  if (!renderer) return;
  const w = innerWidth / 2 / view.s, h = innerHeight / 2 / view.s;
  Object.assign(camera, { left: -w, right: w, top: h, bottom: -h });
  camera.position.set(view.x, view.y, 100); camera.updateProjectionMatrix(); renderer.render(scene, camera);
  for (const m of marks) {
    m.el.style.left = innerWidth / 2 + (m.p[0] - view.x) * view.s + 'px';
    m.el.style.top = innerHeight / 2 - (m.p[1] - view.y) * view.s + 'px';
  }
}
function show(json) {
  data = json; $('get').textContent = 'Update map';
  if (layer) { scene.remove(layer); layer.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  const built = buildLayers(json); layer = built.group; scene.add(layer);
  marks.forEach(m => m.el.remove()); marks = []; $('places').length = 1;
  const missing = [];
  for (const [name, re, type] of LANDMARKS) {
    const named = (e, r) => ['name', 'name:en', 'name:bn', 'alt_name'].some(k => r.test(e.tags[k] || ''));
    // Only these count as a confirmed position. Everything else is marked "check".
    const sure = type === 'station'
      ? e => e.tags.railway === 'station' && named(e, /rangpur|রংপুর/i)
      : e => !!(e.tags.junction || e.tags.place || /^(traffic_signals|mini_roundabout)$/.test(e.tags.highway));
    const tagged = json.elements.filter(e => e.tags && position(e));
    const found = tagged.filter(e => type === 'station' ? e.tags.railway === 'station' || named(e, re) : named(e, re));
    const rank = e => sure(e) ? 2 : +(e.tags.railway === 'station');
    const best = found.sort((a, b) => rank(b) - rank(a))[0];
    if (!best) { missing.push(name); continue; }
    const el = document.createElement('div'); el.className = 'lm'; el.textContent = name; $('labels').append(el);
    el.title = `OSM ${best.type}/${best.id}`;
    const label = sure(best) ? name : `${name} (check: matched “${best.tags.name || best.tags['name:en'] || 'unnamed'}”)`;
    $('places').add(new Option(label, marks.length)); marks.push({ el, p: position(best) });
  }
  say(`${built.count.roads} road pieces, ${built.count.buildings} buildings. OSM data date: ${json.osm3s?.timestamp_osm_base?.slice(0, 10) || 'unknown'}.` + (missing.length ? ` Not found by name in OSM: ${missing.join(', ')}.` : ''));
  draw();
}
const zoom = addControls($('map'), view, draw);
$('in').onclick = () => zoom(1.5); $('out').onclick = () => zoom(1 / 1.5);
$('home').onclick = () => { Object.assign(view, { x: 0, y: 0, s: 0.25 }); draw(); };
$('places').onchange = e => { const m = marks[e.target.value]; if (e.target.value && m) { view.x = m.p[0]; view.y = m.p[1]; view.s = 1.5; draw(); } };
$('get').onclick = async () => {
  $('get').disabled = true; dismissed = false;
  try {
    const { json, saved } = await store.download(progress, data);
    opened = false;
    progress('Drawing the map…'); await new Promise(r => setTimeout(r, 50));
    show(json);
    if (!saved) say($('msg').textContent + ' WARNING: could not store the map on this phone. Tap Save file.');
  } catch (e) { say('Download failed. ' + e.message + (data ? ' Your previous map is still shown.' : '')); }
  $('get').disabled = false;
};
$('file').onchange = async e => { if (!e.target.files[0]) return; say('Opening file…'); try { show((await store.readFile(e.target.files[0])).json); opened = true; } catch (x) { say('Could not open that file: ' + x.message); } e.target.value = ''; };
$('close').onclick = () => { dismissed = true; $('status').hidden = true; };
$('save').onclick = () => {
  if (!data) return say('Download the map first, then save it.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = 'rangpur.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('map'), antialias: true });
  scene = new THREE.Scene(); scene.background = new THREE.Color(0xe9ede4); camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
  const size = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false); draw(); };
  addEventListener('resize', size); size();
  $('map').addEventListener('webglcontextrestored', () => setTimeout(draw, 50));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
  const saved = await store.loadSaved();
  if (saved) { show(saved.json); opened = saved.opened; } else say('No map yet. Connect to the internet and tap Download map.');
  store.loadPublished().then(async found => {
    if (found && (!data || (!opened && store.isNewer(found.json, data)))) { show(found.json); await store.keep(found.text); }
  });
} catch (e) { say('This browser could not start the map: ' + e.message); }
navigator.serviceWorker?.register('sw.js').catch(() => {});
