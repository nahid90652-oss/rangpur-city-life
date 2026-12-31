export const CENTER = { lat: 25.746, lon: 89.250 };
export const BBOX = '25.700,89.205,25.790,89.295'; // south,west,north,east
export const SERVERS = ['https://overpass.private.coffee/api/interpreter', 'https://ovp.dresel.systems/api-as/interpreter'];
// Names only. Positions always come from OpenStreetMap, never from this file.
export const LANDMARKS = [
  ['Shapla Chattar', /shapla|শাপলা/i],
  ['Jahaj Company Mor', /(jahaj|jahaz) ?company|জাহাজ ?কোম্পানি/i],
  ['Payra Chattar', /pa[iy]ra|পায়রা|পায়রা/i],
  ['Kachari Bazar', /ka(ch|c)ha?ri|কাচারী|কাচারি|কাছারি/i],
  ['Rangpur Railway Station', /rangpur.*(railway|station)|রংপুর.*(স্টেশন|ষ্টেশন)/i]
];
