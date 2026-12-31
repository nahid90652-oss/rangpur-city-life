import * as THREE from './three.module.min.js';
import * as store from './data.js';
import { project } from './geo.js';
import { findLandmarks, report } from './landmarks.js';
import { createCity } from './city.js';
import { createCamera } from './camera.js';
const $ = id => document.getElementById(id), say = t => $('msg').textContent = t;
const QUALITY = { Low: { near: 120, far: 400, ratio: .75 }, Medium: { near: 200, far: 600, ratio: 1 }, High: { near: 300, far: 850, ratio: 1.25 } };
let city, data, marks = [], results = [], scale = 1, frames = 0, since = performance.now(), last = 0, good = 0, chunks = 0;
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), powerPreference: 'default' });
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd8ea);
const camera = new THREE.PerspectiveCamera(55, 1, 2, 2500), cam = createCamera(camera, $('view'));
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), new THREE.MeshBasicMaterial({ color: 0x9dae86 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -.5; scene.add(ground);
const quality = () => QUALITY[$('quality').value];
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, quality().ratio) * scale); renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
function show(json) {
  data = json; city?.dispose(); city = createCity(json, scene); $('get').textContent = 'Update map';
  marks.forEach(m => m.el.remove()); marks = []; $('places').length = 1; results = findLandmarks(json.elements);
  for (const r of results) {
    if (!r.element) continue;
    const [x, y] = project(r.at), name = r.status === 'OSM MATCH' ? r.name : `${r.name} (CHECK)`;
    const el = document.createElement('div'); el.className = 'lm'; el.textContent = name; $('labels').append(el);
    $('places').add(new Option(name, marks.length)); marks.push({ el, p: new THREE.Vector3(x, 20, -y) });
  }
  const c = city.count; say(`${c.roads} road pieces, ${c.buildings} buildings (${c.realHeights} with OSM height, the rest estimated).`);
}
// 30 FPS cap; lower resolution and distance when slow, restore after a steady spell.
function frame(t) {
  requestAnimationFrame(frame);
  if (t - last < 32) return; last = t;
  cam.update(); const q = quality();
  if (city) chunks = city.update(cam.goal.x, cam.goal.z, q.near * scale, q.far * scale);
  renderer.render(scene, camera); frames++;
  for (const m of marks) {
    const v = m.p.clone().project(camera), on = v.z < 1 && m.p.distanceTo(camera.position) < 1500;
    m.el.style.display = on ? '' : 'none';
    if (on) { m.el.style.left = (v.x + 1) / 2 * innerWidth + 'px'; m.el.style.top = (1 - v.y) / 2 * innerHeight + 'px'; }
  }
  if (t - since > 3000) {
    const fps = frames * 1000 / (t - since); frames = 0; since = t;
    if (fps < 25 && scale > .6) { scale -= .1; good = 0; resize(); }
    else if (fps > 28 && scale < 1 && ++good >= 5) { scale += .1; good = 0; resize(); }
    const heap = performance.memory ? `, JS memory ${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB` : '';
    $('stats').textContent = `${fps.toFixed(0)} FPS, ${chunks} chunks, ${renderer.info.render.triangles} triangles, detail ${Math.round(scale * 100)}%${heap}`;
  }
}
$('quality').onchange = () => { scale = 1; resize(); };
$('left').onclick = () => cam.goal.yaw -= .4; $('right').onclick = () => cam.goal.yaw += .4;
$('in').onclick = () => cam.zoom(.7); $('out').onclick = () => cam.zoom(1.4);
$('tilt').onclick = () => cam.goal.pitch = cam.goal.pitch > 1 ? .35 : cam.goal.pitch > .6 ? 1.3 : .8;
$('places').onchange = e => { const m = marks[e.target.value]; if (e.target.value && m) Object.assign(cam.goal, { x: m.p.x, z: m.p.z, dist: 200 }); };
$('report').onclick = () => say(data ? report(results) : 'Load the map first.');
$('get').onclick = async () => {
  $('get').disabled = true;
  try { show((await store.download(say, data)).json); } catch (e) { say('Download failed. ' + e.message); }
  $('get').disabled = false;
};
$('file').onchange = async e => { try { show((await store.readFile(e.target.files[0])).json); } catch (x) { say('Could not open: ' + x.message); } };
addEventListener('resize', resize); resize(); requestAnimationFrame(frame);
store.loadSaved().then(async s => { if (s) show(s.json); else { const p = await store.loadPublished(); if (p) show(p.json); else say('No map yet. Tap Download map.'); } }).catch(e => say('Could not load: ' + e.message));
navigator.serviceWorker?.register('sw.js').catch(() => {});
