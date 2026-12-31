# Rangpur City Life 3D: Phase 2.1 (3D base)
NOT tested with real Rangpur data or on a phone. Keep it in its own repository so Phase 1 stays untouched.

## Android steps
1. github.com > + > New repository > rangpur-city-3d, Public.
2. "uploading an existing file": select all files in this folder, commit to main.
3. Settings > Pages > Deploy from a branch > main, / (root) > Save. Wait 10 minutes.
4. Open https://YOUR-USERNAME.github.io/rangpur-city-3d/ in Chrome. Use Download map if none appears.
5. One finger moves; two fingers zoom, twist to rotate, slide up/down to tilt.
6. On each of Low, Medium, High move around for 5 minutes. Note FPS, chunks, JS memory, heat, crashes.

## Done
3D buildings from OSM footprints and heights (else estimated), roads with centre dashes, 13 landmark labels,
250 m chunks, two detail levels, culling, disposal, 30 FPS cap, adaptive detail.
## Not done
Windows, doors, roof details, sidewalks, landmark models, background worker (map file is still read on the main thread),
rotation/tilt limits tuning. Dashes and widths are generic, not surveyed. Courtyards are filled.
