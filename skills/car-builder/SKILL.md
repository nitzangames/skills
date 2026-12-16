---
name: car-builder
description: Build an original 3D car in an empty project or integrate, repair and review game vehicles and sprites, including special event rivals, motorcycles, trucks and aircraft. Use the standalone JavaScript and Three.js studio for procedural modeling, photo comparisons, fictional branding, driver fit, wheel contact, showroom previews, race LODs and runtime checks.
---

# Car Builder

This skill works in an empty project or an existing game. Review each vehicle in a batch individually. Apply the same close-up quality standard to collectible vehicles and special opponents.

## Choose the deliverable

- **New 3D car.** Start with an editable model and a way to view it. If the workspace is empty, use the user's preferred format. For a browser preview, start with the included Three.js studio below. For a study without any libraries, generate an indexed mesh and export OBJ with a matching MTL or draw the mesh in a local HTML canvas. Keep the source that generates the result. Make the car from original geometry. Use photos, measurements or sketches for proportion and detail.
- **Existing vehicle.** Trace the reported view back to the source mesh, sprite or generator. Thumbnails, showrooms and races can use different assets. Check the project's scale, orientation, pivot, lighting and detail levels. Preserve approved geometry and refresh only the outputs affected by a repair.
- **Sprite.** Mark axle centers, ground line and pivot in pixels. Check the silhouette and wheel openings at gameplay size. Align the pivot across steering, damage and direction frames. Draw asymmetric marks separately on mirrored frames.

## Run the standalone studio

Copy the **contents** of [assets](assets/) to a fresh project directory. Work in that copy. The starter includes [an original coupe](references/studio.png) with a simplified opaque canopy, procedural wheels, studio lighting, a reflective floor and three levels of detail. Use it to verify the setup. For an existing project, bring over only the modules you need and preserve the project's own build process.

Use a recent Node.js LTS with npm, a WebGL 2 browser and Python 3 for the local server, or any equivalent static server. From the copied directory run the following.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run bake
npm test
python3 -m http.server 8080 --bind 127.0.0.1
```

The standalone release ZIP includes both npm packages in `vendor/`. With that folder present, add `--offline` to the first command. A source checkout fetches the pinned packages from npm on first install. Serve only the copied studio directory. Open `http://127.0.0.1:8080/`, drag to orbit, scroll to zoom, and compare Original, Race and Distant using Split.

Replace [src/car.js](assets/src/car.js) with the requested model. The sample studio assumes a two-axle car. For other layouts adapt the wheel mounts, contact shadows, camera framing and preview code to the vehicle. For the sample layout, export two `axles` records and a deterministic `buildCar()` returning `{ car, M, hubs }`. Keep browser code in [src/preview.js](assets/src/preview.js) so the same constructor runs in Node. Re-run `npm run bake` and `npm test` after geometry changes and reload the page. The bake writes derived files to `public/`. Exclude the source, tooling and dependency folders from game builds.

## Build and compare one vehicle at a time

1. **Establish the reference.** Use the [photo research guide](references/photo-research.md). For each new or rebuilt realistic vehicle, identify the exact generation, body, trim and wheels and inspect multiple matching photos. Save source links, observations and estimates privately by vehicle ID. For original or stylized designs, compare against the agreed concept and proportions. Respect offline and supplied-only requests.
2. **Preserve a consistent identity.** Follow the [fictional identity guide](references/identity.md). Use one original make, model, trim, emblem and graphic treatment per vehicle across art, UI, search, metadata, URLs and downloads. Preserve existing fictional identities, roster IDs and save data. Replace real marks in the master before baking. Keep approved geometry through a rebrand.
3. **Shape the master.** Follow the [surface, materials and assembly guide](references/coachwork.md) for procedural 3D work. Build dedicated model-specific sections, openings, glass, lamps, wheels and cockpit. Reuse math and project utilities. Exclude downloaded vehicles, extracted or third-party vehicle meshes, mesh-derived measurements and generic fleet shells. Keep geometry, materials, trim and generated maps editable. Give steering, spin, suspension, lamps and movable panels independent controls where needed.
4. **Compare and correct.** Follow the [visual review guide](references/visual-qa.md). Place matched renders beside the actual references for each vehicle. Check the silhouette in neutral clay, then inspect the finished model under moving highlights. Fix visible differences and recapture the affected views before deriving lower levels. Record deliberate departures and missing angles.
5. **Derive the runtime assets.** Follow the [LOD bake and comparison guide](references/lods.md). By default, generate race LOD 1 and distant LOD 2 independently from approved showroom LOD 0. Follow the project's formats and budgets. Refresh affected lighting caches, meshes, thumbnails, sprites and share art after source changes.
6. **Verify in play.** When integrating a playable vehicle, follow a sibling through registration, selection, spawning and driving. Attach collision shapes, wheel mounts and lights to the intended transforms. Keep physics independent of visual detail. Check the intended master, wheel contact, driver fit, lights and moving parts in the player's view. Compare matching frames at every supported level. Verify actual drawn geometry, decreasing triangle counts and switching in both directions. Use projected size with hysteresis where supported.

## Hand off evidence

Deliver editable source and the commands to rebuild and view it. For each vehicle, include matched captures or a local split view, the views and controls tested, corrections and any missing checks. For LOD work include measured counts by level. Distinguish studio renders, gameplay captures and hardware measurements. Scope the evidence to the change. A successful bake or passing test alone cannot establish visual fidelity.
