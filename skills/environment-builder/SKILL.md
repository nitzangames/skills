---
name: environment-builder
description: Build or refine 2D and 3D game environments, from a single location to a whole-map detail loop. Use for terrain, architecture, interiors, scenery, landmarks, lighting, and area-by-area world building in authored or procedural games.
---

# Environment Builder

Find where the game loads the location and what produces the visible scene. A level might combine hand-placed props, a tilemap, generated terrain, and baked lighting. Trace an existing feature similar to the requested change to its editable source. Use the game's camera, scale, and art direction to judge the result.

## Run the world detail loop

Use this loop when the user asks to keep improving a world or to work through several areas. Use the game's own divisions and the scope the user named.

1. **Map the playable areas.** Start from what the game actually loads. Include separately authored locations and the transitions players travel through. Keep a short record of what still needs a visit, what changed, and what was verified. For an endless generator, define coverage by biome or encounter type and use repeatable seeds.
2. **Pick one area and play it.** Enter the way a player would, using the normal camera and movement. Save a before view. Identify what the place is for, what players should recognize on arrival, and what feels missing. Preserve open space that serves speed, sightlines, pacing, or discovery.
3. **Build what belongs there.** Use the project's art and level-building pipeline. Add new places or structures where the layout calls for them. A ferry landing can give a coastal town a destination. An abandoned lift can make a cavern junction recognizable from either tunnel. Carry the idea through to the approach and the details players encounter up close.
4. **Play it again and correct it.** Repeat the route and match the before view. Check that the new work reads at gameplay speed and that nearby movement and interactions still work. Fix problems and replay the affected stretch. Record what passed and any checks still open.
5. **Continue to the next area.** Use the coverage record to choose the next gap and resume there after an interruption. Keep going within the requested scope. Finish when each area has been visited, needed changes have been verified in play, and any intentionally retained areas have a recorded reason. If a limit interrupts the pass, identify the remaining areas.

## Give the place an identity

- Choose a feature that tells the player where they are or what happens here. For a fishing harbor, the crane boom can identify the docks from across the water. Nets, bollards, and worn quay edges become visible as the player approaches. In an interior, a lit counter or distinctive doorway can do the same work at room scale.
- Block out the ground, walls, major silhouettes, and sightlines from the viewpoints players actually use. Size openings and props against a familiar character, vehicle, or tile. For a scenery edit around an existing play space, preserve its routes, clearances, and interaction points.
- Settle the largest shapes and light sources before adding surface detail. Check how light falls on nearby surfaces and whether the player can still pick out entrances, hazards, and interactive objects. At gameplay zoom in 2D, inspect tile transitions and sprite draw order. In 3D, check props against slopes, contact shadows, and what blocks the camera on approach.
- For procedural dressing, compare the same seed before and after, then sample other seeds for floating objects, overlaps, or blocked passages. For repeated assets, judge their cost across the visible scene using the project's own budgets.
- For a map-wide pass, trace a representative prop in each district to the code that draws it. A park, a street planter, and a wilderness tile may each have their own tree builder. Record the placements each builder owns and keep any individually authored landmarks in that inventory. For buildings, reconcile map footprints with the live scene. A motel can occupy several footprint records, while a separately built landmark can occupy none. Track street views, interiors, and playable approaches according to what was actually inspected. Compare neighbouring regions from the same camera height and distance to see whether their silhouettes are distinguishable.
- On sloped lots, measure the street threshold and the service threshold independently. A building base taken from its highest corner can leave a convincing door several metres above the approach. Use the actual porch deck where one exists, or meet the walking surface at that doorway. Follow the approach from the sidewalk and check its width through nearby steps and fixtures.
- On open ground, look at the same patch from the player's height and from across the scene. A grass blade can look sharp up close while its clump repeats in rows across a hill. Place vegetation in patches that follow the ground conditions, and carry their colour into the underlying surface so a meadow still reads as a meadow when the blades disappear at distance.
- If a dirt path appears to hover or casts a striped shadow at low sun, check the height of the rendered terrain against the walking surface. They can differ even when sampled at the same coordinates. Fit the path to the visible terrain triangles and let surface paint receive shadows without casting its own. Inspect the base of a nearby post to catch any gap that a feathered edge hides. For a scaled trunk or footing on a steep slope, sample around its world-space footprint and convert the lowest height back to model space before drawing it. A fixed burial depth measured at its centre can leave the downhill side exposed.

## Review in play

After building or changing anything, capture screenshots of the result and look at them before calling the work done. Take them from the viewpoints used before the change so the two sets can be compared. A passing test or a clean build says nothing about how the place looks. If the capture shows a problem, fix it and capture again.

Use the project's normal import or bake step when the edited source requires it. Revisit the location through the game with matched camera, lighting, and quality settings for a comparison. Move through the affected space at the player's pace to catch flicker, popping, and occlusion. For a fixed-camera scene, review the playable frame and the states that change it.

For z-fighting, move the camera sideways while watching the specific sign, wall, roof or paving from the reported distance, then repeat up close and across any scenery detail transition. Trace both surfaces to their builders. Give coincident faces a single owner, and fit a decal to its backing or paint it into the same material. If physically separated surfaces across several locations lose their depth order only at range, check the gameplay camera and depth buffer. In Palm Bay, the gameplay renderer enables `logarithmicDepthBuffer: true`. Use `createWorldShaderMaterial` for custom world-space effects so opaque and transparent surfaces share Three.js’s depth calculation. When changing a renderer's depth mode, verify near and distant occlusion and measure frame time in the same views.

For a group of exteriors, place opposite corner cameras beyond both wall planes so the pair shows all four elevations. Look through a contact sheet for foreground roofs or trees that conceal the subject. If a camera needs to move, retake both comparison images from the new position. A room or lighting registry can supply indoor views that an exterior footprint survey misses.

When a painted trail promises a route, walk its actual centerline from the public approach through each changed junction. A traversal test with independent waypoints can steer around a sign or prop that blocks the path players see. In a procedural map, sampling the same curve for drawing and traversal keeps that check meaningful as the trail moves.

In Quarter Mile / DragRacing, use the [venue authoring guide](references/quarter-mile.md) for scenery placement, the scoped exporter, triangle report, and Locations viewer.

For repeating hillsides, dark terrain lines, or landmarks that float on slopes, use the [Ridge Run terrain guide](references/ridge-run.md). Its diagnostic steps also apply to other heightfield landscapes.
