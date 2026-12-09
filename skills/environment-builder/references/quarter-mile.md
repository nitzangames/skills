# Quarter Mile venue authoring

Work from the DragRacing checkout. The Rust track builders author the static scene. The JS/Electron game loads its packed geometry and lights through `Stage.buildTrack` in `web/src/renderer.js`. The Locations viewer uses this same renderer. Read `docs/look-target.md` for the art direction and the relevant sections of `docs/rendering-contracts.md` for the system being changed.

## Compose the strip

- Find the venue slug in `web/data/rules.js` under `ENV_IDS`. For an existing location, capture the relevant view before editing. Choose a feature the player can recognize in a moving race shot. At Highway 9 the fuel canopy, branded service van and overhead signs all describe the same place.
- Block out the start, middle distance and finish from the lane. Give the start a readable landmark, let roadside forms establish speed and put the distant skyline behind the finish. Keep open sky around the starting tree and distance boards. Judge scale beside a car or a spectator.
- Use metres, +Y up, and decreasing Z down the strip. The start is at Z = 0 and the quarter-mile finish is at Z = −402.336 m. In `native/src/track.rs`, `build_track` owns pavement, staging and timing infrastructure. `venue_build` dispatches the location dressing. Follow the selected builder into its module. Use `CAM_LANE_X`, the board and mast clearance helpers, and each prop’s full rotated footprint when placing tall or repeating forms.
- Establish three-dimensional forms with strong silhouettes and a small family of venue colours. Put depth into eaves, recesses, wheel arches and machinery that reads in profile. Reuse the venue atlas for lettering and broad surface detail. Check the result at race distance before spending triangles on something visible only in orbit.
- Keep repeated scenery instanced and placement seeded. Follow the builder’s density levels and `place` footprint logging. Append new shared shapes after the existing mesh IDs. Older packed venues can reference a shorter prefix. An edit to an existing shared form affects every scene that uses it.

For specific implementation examples or adding a new venue ID, read [Authoring by feature](quarter-mile-features.md).

## Bake and measure

Run these commands at the repo root. Set `helpers` to `scripts/quarter-mile` inside the installed Environment Builder skill folder. Replace `highway` with the requested slug. Run the report before the edit and after the bake to see what a repeated mesh costs across the whole venue.

```sh
helpers="/path/to/environment-builder/scripts/quarter-mile"
node "$helpers/venue_report.mjs" highway
python3 "$helpers/export_venue.py" highway
node "$helpers/venue_report.mjs" highway
npm test
```

The scoped exporter runs the repo’s `tools/js-port/export_meshes.rs` in an isolated build. It writes `scenery.mesh.gz` and the selected `venue-N.scene.gz` and `venue-N.lights.gz` under `web/public/models/`. Pass multiple slugs for a shared placement change. Use `--out DIR` to stage a bake and `venue_report.mjs --models DIR highway` to measure it there. The full `tools/js-port/export_assets.py` also rebuilds the playable fleet and its mounts. A browser-only shader edit needs a reload. An atlas artwork edit needs the corresponding atlas generator.

The report counts static triangles for the packed density-2 scene, including the JS spectator variants. `web/tests/assets.test.js` enforces the current ceiling of 252,120. Multiply detail by the number of placements when planning a change. For authoring edits run `cargo test --release -p drag-native track::`. On this Mac, prefix the command with `AR="$(xcrun --find ar)"`. The Rust tests also cover lower densities, sightlines, footprints and closed mesh bounds. Measure frame time on the target device when making a performance claim.

## Review in the game

Use the existing Locations server or start it with `npm run locations`. The usual address is `http://localhost:5268/locations.html?location=highway&view=5`. Use the port Vite actually reports. The view number is one-based. Reload after a bake so the page reads the new shared mesh library.

Compare the same eye, target, field of view, viewport and quality before and after. Orbit a detailed prop to see its reverse side and its contact with the ground. Switch to **Drive the strip** and scrub or play past it to catch obstructions, flicker and details that disappear at speed. For a new close-up, append a named view in `web/src/location-views.js` so existing links keep their meaning. Share the direct view and a matched image pair when the user wants a comparison. For Electron integration changes, also run `npm run smoke:desktop`.
