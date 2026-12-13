# Showroom, race and distant meshes

For a fictional vehicle, finish the branding on the master before baking. Check that emblems and inscriptions in all levels use the same original artwork. Regenerate every affected cache after a rebrand. Use the approved LOD 0 geometry for the showroom. Generate LOD 1 and LOD 2 independently from that same master. Reserve LOD 2 for cars small enough on screen that the loss of close detail is acceptable. Retain each model's own silhouette, contact points, glass, paint layout, headlamp and taillamp signatures, spoke pattern and moving parts. Leave collision, physics and axle locations independent of visual LOD.

## Bake outside the render loop

In the bundled studio, run `npm run bake` followed by `npm test` in the copied project. The first command computes lighting before simplification. The second checks the two generated meshes, switches levels in both directions and verifies the original geometry is restored. The remaining setup details are for bringing these tools into an existing project.

For a Three.js project with ES modules, copy [tools/bake-lods.mjs](../assets/tools/bake-lods.mjs) and [src/builder/lods.js](../assets/src/builder/lods.js) into the corresponding project paths. Keep the project's Three.js revision. The build tool uses `meshoptimizer` 1.3.0 as a **development** dependency. It consumes a Node-compatible constructor returning `{ car, M }`, where `M` is the material palette. Adapt paths or supply a small wrapper if needed. Use an individual output prefix per car and per incompatible renderer.

For the optional static visibility bake, copy [tools/bake.mjs](../assets/tools/bake.mjs) and [src/builder/occlusion.js](../assets/src/builder/occlusion.js). The standalone bake expects `buildCar` in `src/car.js`. An existing project's own visibility generator takes precedence. The cache signs the geometry and transforms and stores one byte per opaque vertex. Apply it to the full master in the same pose before adding viewer helpers or moving parts. If it returns false, regenerate it. Shared geometry reuses its first cavity attribute. Clone before baking if instances need different shading. For pop-ups check exposed optics in the raised pose and avoid permanently shadowing the closed hood.

Run from the target project root, adapting the package manager and names.

```sh
npm install --save-dev --save-exact meshoptimizer@1.3.0
node tools/bake.mjs
node tools/bake-lods.mjs src/car.js buildCar public/car public/visibility.bin
```

For a car without baked visibility, omit the lighting step and the last argument. The arguments are the source module, constructor export, destination prefix and optional visibility file. The tool writes `public/car.lod1.bin` and `public/car.lod2.bin` and verifies both through the runtime reader. Retain the command in the project build workflow. Rebuild after changes to shape, normals, batching, material policies, shading or target Three.js version.

## Tune visually

The helper selects original vertices using position, normals and baked cavity. It gives paint (`M.paint`, `M.stripe`) and transparent covers more geometry and locks their open borders at race detail. The initial fractions below apply per geometry. The measured whole-car ratio will vary.

| Geometry | Race | Distant |
| --- | ---: | ---: |
| Body, livery and glass | 32.5% | 8.5% |
| Other rigid parts | 8.9% | 2.5% |

The included coupe measured 431,300 → 54,127 → 15,471 triangles with the pinned dependencies. Different bakes, engines and shapes can legitimately produce other counts. Avoid padding geometry or forcing a fixed quota.

- Set `mesh.userData.lodPolicy` or `material.userData.lodPolicy` to `'skin'` to protect other painted surfaces, bezels or rims, `'keep'` to preserve a small critical element, or `'trim'` for less prominent parts. Apply tags to final meshes after batching or use distinct materials. A shared geometry takes the strongest policy. Keep critical parts outside large merged assemblies so protecting them stays cheap.
- For a distorted badge, jagged stripe, oval projector, lost grille edge, broken wheel arch or shading ripple, fix that component and repeat the capture. Increase the local budget, keep borders locked, rebuild simpler curved sections, or author a simpler fitting at distance. Check UV seams, alpha edges and hard normals explicitly. The reducer retains the selected UVs but does not optimize for texture error.
- Prefer indexed patches with shared vertices on smooth panels. Locking every open border of a non-indexed triangle soup can leave that entire part unchanged at race detail. Preserve real UV and hard-normal seams when indexing.
- This tool targets rigid, single-material triangle meshes with ordinary float positions and normals. Tiny parts and unsupported layouts such as material arrays, skins, morphs, instancing and interleaved data stay unchanged. Provide custom lower geometry where necessary. If whole-car counts do not decrease at each level, the bake fails. Inspect the changed geometry counts and fix the cause.

## Wire the levels and review them

See [the working preview](../assets/src/preview.js) for loading the visibility file, installing both levels and connecting [the split control](../assets/src/lod-review.js) to the camera. Adapt URLs to the target application's asset base. The optional fourth argument to `mountLODReview` selects the initial level. Pass zero for the full model, or omit it to start with a race comparison.

Call `review.draw()` after resizing or changing lights, pose or paint. Advance the simulation and camera only once per frame. The split view renders twice with the same state. Use `review.select(2, false)` for a single-level comparison and `review.select(1, true)` to restore split. On teardown remove listeners, call `review.dispose()`, then `lods.dispose()`, then release the original car normally.

In gameplay omit the overlay. Bind `carLODs` before reparenting wheels or adding drivers, install the desired level files once and use `lods.use(0)`, `lods.use(1)` or `lods.use(2)` before drawing. Swap the existing mesh references only. If a file is missing or mismatched, keep a known working level, report the failure and fix the bake. Exercise the installed game path. Merely creating files or setting a distant flag leaves rendering unchanged.

Select race versus distant by projected size with hysteresis. For a perspective camera estimate tire pixels as `diameter * drawingBufferHeight * camera.projectionMatrix.elements[5] / (2 * depth)`, with positive camera-space depth. Enter distant below a smaller size and return to race above a larger size. Tune both while driving past the camera. For a starting experiment, try 51 and 62 pixels. Reserve full detail for inspection and sufficiently near views. A handheld is a reason to measure target scenes before choosing a preset.

## Verify cost and appearance

- Toggle 0 → 1 → 2 → 1 → 0. Confirm each original mesh reference returns. Check finite vertices, in-range indices, material assignments, normalized cavity attributes, intact mirrored geometry, wheel contacts and moving pivots. Try lamps off, raised and lit, wheel rotation with stationary calipers, and steering or suspension travel where applicable.
- Compare locked front and rear three-quarter, profile, lamp, wheel, hood reflection and real race-distance views. Include 1280×800 chase and opponent frames for a Steam Deck target. Inspect each transition in motion for shimmer, cracks, disappearing lights, abrupt stance changes and popping. Render the actual lower levels and verify the active triangle count, including in the final build.
- The table counts mesh triangles across placements and buffer bytes per unique geometry per level. These files store reduced indices. Loading compacts the current master's attributes, so the runtime still constructs LOD 0 and keeps installed levels resident. Budget total memory and startup separately. For a strict load budget export independent compact geometry for the active tier. Measure draw calls, frame times, materials, reflections and shadows with the split review disabled on target hardware before claiming performance.
