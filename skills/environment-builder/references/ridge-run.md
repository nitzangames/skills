# Ridge Run terrain and roadside scenery

Paths below are relative to the TrickRacing checkout. To revisit a reported location, open the game with the same seed, such as `/?seed=mango`. Note the checkpoint, which side of the road the feature is on, and the camera direction. The menu overview (**O**) shows repetition across a hillside. The chase camera shows material scale, ground contact, and clearance from the road.

## Repeating or striped hillsides

- **A recognizable stone or tuft repeats.** Keep the close-up texture at a believable world scale. In `src/landscapeMaterials.js`, neighbouring cells blend differently offset, scaled, and rotated samples of the same scan. Cliff sampling limits the rotation so rock beds still run through the face. If the repeating shape is a stand of grass, inspect the placement in `src/groundCover.js`. Its planted clumps also stamp the distant ground-colour map.
- **Dark lines appear on a lit slope.** Hold the same frame and disable received shadows on the terrain for a diagnostic render. If the lines disappear, inspect the terrain's shadow-casting faces and the fitted light camera in `src/board.js` and `src/courseShadows.js`. Ridge Run uses back-facing terrain triangles to cast ridge shadows. If shadows change little, try the surface colour alone, then restore bump lighting. Lines that return with bump lighting point to the material blend. Compute texture gradients before randomizing the tile coordinates, transform those gradients with each sample, and blend the individual surface slopes. Taking a derivative of the blended heights can turn a material boundary into a lit ridge.

## Floating landmarks and broken ground

- Sample the rendered triangles at each support or around the foundation perimeter. A tower planted at its centre can still hang in the air on the downhill side. `sampleTerrain` in `src/terrain.js` follows the mesh's triangle diagonal, including the refined summit patch. Where coarse and fine terrain meet, `src/terrainGeometry.js` stitches the edges into one surface.
- Check the full footprint against nearby switchbacks and signs. A boulder clear of the road that spawned it can intrude on the next bend. For a sudden shelf between two road elevations, inspect the cut under both stretches of pavement and the slope between them before moving the scenery.

For a geometry edit, run the matching regression from the repo root. For example, `node --test tests/canyon.test.js` checks that the arch is grounded, its opening is clear, and the Mango hillside descends between switchbacks. The lighthouse foundation and summit patch have separate checks in `tests/lighthouse.test.js` and `tests/summit.test.js`. For a shading edit, reproduce the reported camera angle and, when the artifact is device-specific, check it on the affected renderer.
