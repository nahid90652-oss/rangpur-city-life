# Rangpur City Life: Phase 1 map (Build 3.1)

Status: NOT yet tested with real Rangpur data or on a real Android phone.

A flat map of Rangpur drawn with Three.js from OpenStreetMap data. No build step.
Live site (after GitHub Pages is on): https://nahid90652-oss.github.io/rangpur-city-life/

## Turn on GitHub Pages
Repository Settings > Pages > Source: Deploy from a branch > main, / (root) > Save.

## Use
Download map / Update map: gets data from OpenStreetMap servers. Older data never replaces a newer map.
Save file: saves rangpur.json. Uploaded next to index.html, visitors load it automatically.
Open file: loads a saved map and keeps it until you tap Update map.

## Updating the app
Upload all changed files in one commit, then raise the cache name in sw.js (rangpur-app-v4) and the
build number in index.html. Wait 10 minutes. On the phone, open the site online, close every tab and
app window of it, then open it again.

## Files
index.html, style.css, main.js, config.js (area, servers, landmarks), data.js, geo.js, layers.js,
controls.js, sw.js (offline), manifest.webmanifest, icons, three.module.min.js (MIT, THREE-LICENSE.txt).

## Limitations
No road names, search, GPS, water or parks. Building courtyards are filled; split outlines are skipped.
Area is about 9 x 10 km. OpenStreetMap may be incomplete. Landmark matches marked "check" need checking.
Map servers may be busy or refuse requests.

## Data
Map data (c) OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
