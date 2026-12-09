# Quarter Mile car builder

Work from the DragRacing repository root. Start with `docs/electron.md` for the playable fleet and `tools/cars/README.md` for Blender and the native authoring model.

## Choose the source that controls the shot

The JS/Electron game loads the packs in `web/public/models/`. A car's Blender QMC supplies measured panel layouts, wheel centers, cockpit, and lamp mounts. The generator in `tools/cars/fleet/` builds the playable surfaces and both detail levels. Check `designs.mjs` for dimensions and wheel design, `sections.mjs` for the body profile, and the feature module for a local change. For a tire sitting below the pavement, check car placement in `web/src/renderer.js` and the strip surface in `web/src/road-mirror.js` before altering the wheel mesh.

After a fleet edit or a newly exported QMC, run `python3 tools/js-port/export_assets.py` to rebuild the game packs and mounts. Run `npm test` and inspect the car in the same garage or race view with `npm run dev` or `npm run desktop`. Use the native capture workflow below when the change also affects the native model.

## Identify the body

Resolve the game name and ID in `core/src/balance.rs`. Look up real-world inspirations in `tools/all-car-gallery.py` and cross-check the authoring notes in `tools/cars/<id>_<name>.py`. Some cars are original designs. If an inspiration has no roster match, tell the user and label any stand-in or new study explicitly. Use the game's fictional name in production model files.

## Add a playable car

- Follow an existing sibling in the live roster in `web/data/rules.js`. The fleet bake iterates those car IDs and reads their entries in `tools/cars/fleet/designs.mjs` and `sections.mjs`. Verify the new car can be selected and spawned in Electron.
- Append a stock row and an archetype. Stock rows index saved records, while archetypes select chassis, physics, and mesh tables. Trace a sibling through `core/src/chassis.rs`, `core/src/balance.rs`, and the native `BODIES` and `body_id_for` registry. Preserve the released demo roster and seeded challenge pools when adding a full-game car.
- Register the garage capture label and gallery reference. Match the engine family in `native/src/audio/sampled.rs`, `tools/stable-audio-catalog.py`, and the shipped audio manifest. Regenerate the catalog for the same recordings. For a lit road car, choose a night-pool reference in `native/src/carmesh/night_pool.rs` and check that the renderer collects every authored beam.
- Calibrate the launch guide against the final drivetrain and tire tune with `DRAG_CALIBRATE_CAR=<id> cargo test --release -p drag-core --test balance_report calibrate_launch_windows -- --ignored --nocapture`. Compare elapsed times when placing a career or cup opponent. Exercise purchase, upgrades, racing, and save migration through the roster integration tests.

## Shape the car at game scale

- Anchor the reference to the axle centers first. Work in metres, +Y up, nose at −Z, right side at +X. Use the body's chassis and full suspension travel to place wheels and size the openings. Wheels are authored in wheel-local coordinates. Match the overhangs, roof peak, cowl, beltline, and front and rear widths before adding detail. Use `tools/cars/fitgate.py` when a calibrated drawing or blueprint table exists.
- For fenders, follow the wheel opening in side view *and* the shoulder in plan. Give the lip a return into a lined wheel well. Add sections where curvature changes the silhouette or a highlight breaks at a diagonal. `d8_orbit_turbo.py` shows both denser curved fenders and export of their smooth normals. Keep its matching `.nrm` with the QMC when rebuilding that body. In `c9_solis_mr.py`, the wheel opening clips a continuous panel defined at body-space height. The shoulder and well follow the same edge. This prevents a pinch above the tyre when a high arch leaves little sheet metal. The native uploader smooths shallow bends within each exterior material across the roster. Give a visible silhouette change its own geometry.
- For a painted wedge beside the windshield, lay out the glass openings first. Sweep the lower windshield corners into the cowl, carry the door glass forward, and use their shared edges to form the narrow crowned pillar. Tune width and rake to each car. `windshield.py` fits seven-column bodies. `a1_aria.py` shows a bespoke roof rail and fixed quarter light. A glass-edge distance includes the seals. Compare it at several heights before calling the pillar too wide.
- Author exterior panes in GLASS with inset seals and LINER backing. The game opens the validation pockets and builds the visible cabin in `native/src/carmesh/cabin.rs`. Inspect daylight reflections, cabin depth, and the rear view in the native renderer. For pop-ups, build the closed lid, trim opening, and night cavity from the same edge coordinates. Check the closed lids by day and the raised pods and emitters at night.
- On the Solis MR (`c9_solis_mr.py`), a rear screen station 5 mm from the sill collapsed under the glass inset. Space stations at the pane boundaries with room for the seal and lining. For an integral bridge spoiler, open the deck under each support and the blade underside over it, then join their edges. This gives the spoiler a visible gap and keeps interior faces out of the export. When a bumper wraps in plan, carry its undertray, lamp recesses and emitters around the corners together. Review the native rear at night with `DRAG_GARAGE_REAR_NIGHT=1`.
- Check the body's own budget in `tools/cars/qmc.py` and its mirror in `native/src/carmesh/model.rs`. The export reports body-space triangles including stripe variants. A GPU throughput benchmark describes a workload across a frame. Use the actual mesh budget and a measured game frame when evaluating extra geometry.

## Export and review a Blender QMC

For an edit, capture the current native model first. This example uses the Aria. Set `car_id` to the chosen game ID and keep the same output root throughout.

```bash
car_id=a1
review_dir=$(mktemp -d)
cargo build --release -p drag-native
DRAG_GARAGE="$review_dir/before" DRAG_GARAGE_CARS="$car_id" target/release/quarter-mile
```

After editing the authoring source, run the exporter. On macOS the project's documented invocation is:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 \
  --python tools/cars/build.py -- "$car_id"
python3 tools/cars/review.py audit
cargo build --release -p drag-native
DRAG_GARAGE="$review_dir/after" DRAG_GARAGE_CARS="$car_id" target/release/quarter-mile
```

The game embeds `native/assets/cars/<id>.qmc` at compile time. If the authoring change affects a derived Pro body, export it too. A shared geometry module belongs in each consumer's literal `SOURCES` tuple and the matching Rust registry list in the same order. Dependencies are flat. Edits to `carkit.py` or `planclip.py` affect the source hashes of every car. Diagnose export failures at the reported face, glass pocket, or suspension pose.

Compare the native profile, front three-quarter, rear, and night views with the same paint, crop, and camera. Inspect the whole car as well as the changed feature. Use `review.py pair` for a static comparison. For a localhost review, link clearly labeled native captures and open the served page. Run `python3 -m unittest discover -s tools/cars` and `cargo test --release -p drag-native` for geometry or asset-contract changes.
