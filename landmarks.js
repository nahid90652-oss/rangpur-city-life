// Finds landmarks in OpenStreetMap data. Names only here: every position comes from the data.
const KEYS = ['name', 'name:en', 'name:bn', 'alt_name', 'official_name'];
const edu = t => /^(school|college|university)$/.test(t.amenity || '');
const spot = t => !!(t.junction || t.place || /^(traffic_signals|mini_roundabout)$/.test(t.highway || ''));
export const LANDMARKS = [
  ['Shapla Chattar', /shapla|শাপলা/i, spot],
  ['Jahaj Company Mor', /(jahaj|jahaz) ?company|জাহাজ ?কোম্পানি/i, spot],
  ['Payra Chattar', /pa[iy]ra|পা(য়|য়)রা/i, spot],
  ['Kachari Bazar', /ka(ch|c)ha?ri ?baz|(কাচারী|কাচারি|কাছারি) ?বাজার/i, t => spot(t) || t.amenity === 'marketplace'],
  ['Rangpur Railway Station', /(rangpur.*railway|রংপুর.*রেল)/i, t => t.railway === 'station'],
  ['Rangpur Government College', /rangpur (govt\.?|government) college|রংপুর সরকারি কলেজ/i, edu],
  ['Police Lines School and College', /police ?lines? school|পুলিশ লাইন্?স স্কুল/i, edu],
  ['Banker Mor', /banker'?s? ?mor|ব্যাংকার্?স? ?মো/i, spot],
  ['Cantonment Public School and College', /cantonment public (school|college)|ক্যান্টনমেন্ট পাবলিক/i, edu],
  ['Tajhat Palace', /tajhat|তাজহাট/i, t => !!(t.historic || t.tourism === 'museum')],
  ['Begum Rokeya University', /begum rokeya univer|বেগম রোকে.{1,3} বিশ্ববিদ্যালয়/i, edu],
  ['Carmichael College', /c[ae]rmichael college(?!iate)|কারমাইকেল কলেজ/i, edu],
  ['Rangpur Cadet College', /rangpur cadet college|রংপুর ক্যাডেট কলেজ/i, edu],
  ['RMC Shopping Complex', /r\.?m\.?c\.? shopping|আর ?এম ?সি শপিং/i, t => !!(t.shop || t.building)],
  ['Medical Mor', /medical (college )?mor|মেডিকেল (কলেজ )?মো/i, spot],
  ['Rangpur Medical College', /rangpur medical college(?! mor)|রংপুর মেডিকেল কলেজ(?! মো)/i, t => edu(t) || t.amenity === 'hospital'],
  ['Rangpur Zilla School', /rangpur zill?ah? school|রংপুর (জিলা|জেলা) স্কুল/i, edu],
  ['Rangpur City Corporation', /rangpur city corporation|রংপুর সিটি ক(র্পো|রপো)রেশন/i, t => !!(t.office || t.amenity === 'townhall')],
  ['Rangpur Super Market', /super ?market|সুপার ?মার্কেট/i, (t, all) => !!(t.shop || t.building || t.amenity === 'marketplace') && /rangpur|রংপুর/i.test(all)],
  ['Collectorate School and College', /coll?ectorate.*school|কালেক্টরেট.*স্কুল/i, edu],
  ['Lalbag', /lalbagh?|লালবাগ/i, t => spot(t) || t.amenity === 'marketplace'],
  ['Modern Mor', /modern ?mor|(মডার্ন|মডান) ?মো/i, spot]
];
// A road is never used as a landmark, unless it is tagged as a junction (a roundabout).
const isRoad = e => e.type !== 'node' && e.tags.highway && !e.tags.junction && !e.tags.place;
export function centre(e) {
  if (e.type === 'node') return { lat: e.lat, lon: e.lon };
  const b = e.bounds;
  return b ? { lat: (b.minlat + b.maxlat) / 2, lon: (b.minlon + b.maxlon) / 2 } : null;
}
export function outlines(e) {
  if (e.type === 'relation') return (e.members || []).filter(m => m.role === 'outer' && m.geometry).map(m => m.geometry);
  return e.type === 'way' && e.geometry ? [e.geometry] : [];
}
export function findLandmarks(elements) {
  return LANDMARKS.map(([name, re, fits]) => {
    const found = elements.filter(e => e.tags && !isRoad(e) && KEYS.some(k => re.test(e.tags[k] || '')) && centre(e));
    const right = found.filter(e => fits(e.tags, KEYS.map(k => e.tags[k] || '').join(' ')));
    // Boundaries first: a boundary and a point for the same place are not two places.
    const best = (right.length ? right : found).sort((a, b) => (a.type === 'node') - (b.type === 'node'))[0];
    if (!best) return { name, status: 'NOT FOUND' };
    const at = centre(best);
    // Several matches more than about 300 m apart are uncertain.
    const apart = right.some(e => Math.hypot(centre(e).lat - at.lat, centre(e).lon - at.lon) > 0.003);
    return { name, element: best, at, status: right.length && !apart ? 'OSM MATCH' : 'CHECK REQUIRED' };
  });
}
export const report = results => results.map(r => r.element
  ? `${r.name}: ${r.status}, ${r.at.lat.toFixed(6)}, ${r.at.lon.toFixed(6)}, ${r.element.type}/${r.element.id}, "${r.element.tags.name || r.element.tags['name:en'] || ''}"`
  : `${r.name}: NOT FOUND`).join('\n');
