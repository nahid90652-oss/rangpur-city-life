# Rangpur City Life, Phase 1 (build 2): deploy and test from an Android phone

Status: NOT yet verified with real Rangpur data or on a real phone.

## A. Unzip
Open the ZIP in Files by Google and tap Extract. You get one folder, `rangpur-gta`, with no subfolders.

## B. Put it online with GitHub Pages (free)
Button names can change. If one is missing, turn on Chrome menu > Desktop site.
1. Sign up at https://github.com and verify your email.
2. Tap + > New repository. Name: `rangpur-city-life`. Choose Public. Create.
3. Tap "uploading an existing file" (or Add file > Upload files).
4. Tap "choose your files", open the extracted folder, long-press one file, Select all.
5. Wait until every file is listed, then Commit changes.
6. Settings > Pages > Source: Deploy from a branch. Branch: main, folder: / (root). Save.
7. After a few minutes open https://YOUR-USERNAME.github.io/rangpur-city-life/
Everything in a public repository is visible to everyone. Upload no private files.

## C. Test in Chrome
1. The bottom line must say "Build 2".
2. Connect to Wi-Fi, tap Download map, keep the screen on.
3. Success: road and building counts and a data date. Failure: a message naming each server and why. Screenshot either one.
4. Drag, pinch, + , - and Center.
5. Pick each landmark and compare with openstreetmap.org and what you know locally. "check" means the match may be only a shop.
6. Compare several junctions with openstreetmap.org.
7. Reload, then try again in airplane mode.
8. Tap Save file and find rangpur.json in Downloads.

## D. Fix the map for all visitors (recommended after checking it)
Upload `rangpur.json` to the same repository (GitHub's web upload limit is 25 MB per file).
New visitors then load it without contacting a map server.

## Updating
Upload changed files again with the same names and Commit. Wait a few minutes, reload twice.

## Data and licences
Map data (c) OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
Servers: overpass.private.coffee, then ovp.dresel.systems (Asia). Both are free community services.
Three.js: MIT, see THREE-LICENSE.txt.

## Known limitations
No road names, water, search, GPS or routing. Building courtyards are filled; split outlines are skipped.
Area is about 9 x 10 km (config.js). OSM may be incomplete.
