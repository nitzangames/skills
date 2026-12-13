---
name: car-builder
description: Build an original 3D car from scratch in an empty folder or refine a vehicle in an existing game. Includes a procedural JavaScript and Three.js studio. Use for bodywork, glass, lights, wheels, vehicle sprites, showroom previews, race detail levels, and playable car integration.
---

# Car Builder

Start from the brief and the files supplied with it. This folder contains the full workflow. It works in an empty project without a game checkout or any other skills.

## Choose the deliverable

- **New 3D car.** Start with an editable model and a way to view it. If the workspace is empty, use the user's preferred format. For a browser preview, start with the included Three.js studio below. For a study without any libraries, generate an indexed mesh and export OBJ with a matching MTL or draw the mesh in a local HTML canvas. Keep the source that generates the result. Make the car from original geometry. Use photos, measurements or sketches for proportion and detail.
- **Existing car.** Trace the reported view back to the source mesh, sprite or generator. Thumbnails, showrooms and races can use different assets. Keep a local repair scoped to its affected outputs.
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

Replace [src/car.js](assets/src/car.js) with the requested model. Export two `axles` records and a deterministic `buildCar()` returning `{ car, M, hubs }`. Keep browser code in [src/preview.js](assets/src/preview.js) so the same constructor runs in Node. Re-run `npm run bake` and `npm test` after geometry changes and reload the page. The bake writes derived files to `public/`. Exclude the source, tooling and dependency folders from game builds.

## Build the vehicle

1. Establish the body style and key dimensions. Separate measured values from estimates. For a specific vehicle, establish the generation, body style, trim and wheel option. Compare matching profile, front, rear and three-quarter references when available. Respect supplied-only and offline requests. Match camera height and perspective before comparing profiles. For an original design choose a coherent set of proportions and document it.
2. Follow the [bodywork and assembly guide](references/coachwork.md) for a worked layout, panel construction, wheel fit, lamp recesses and interior. Reuse tools across a fleet. Sculpt individual sections, glass openings, fascia, wheel faces, optics and interiors for each car. Inspect a neutral clay pass before adding paint.
3. Keep steering, spin, suspension, lamps and movable panels independently controllable where needed. For fictional brands use the [identity guide](references/identity.md) to create a name and badge and carry the design across the model, variants and viewer.
4. For a playable car, follow a sibling through selection and spawning when one exists. Preserve stable save IDs. Attach collision shapes, wheel mounts and lighting to the intended transforms. Keep vehicle physics independent of visual detail.

## Review the result

- Inspect the side, front, rear, overhead and both three-quarter views. Move a broad highlight across the hood, shoulder and roof to find pinches. Check the wheel wells and underside at road height. Test moving parts at their limits.
- For a change, match camera, paint, pose, lighting and scale before and after. For lower detail levels, follow the [bake and review guide](references/lods.md) to derive each from the approved master. Protect the silhouette, wheel contacts, glass openings and light signatures. Count rendered triangles and check transitions in both directions at gameplay distances.
- Deliver the editable source and the exact steps to view or rebuild it. State which views and controls were tested. Distinguish a preview from an in-game check and identify any unverified behavior.
