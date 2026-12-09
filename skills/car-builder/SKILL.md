---
name: car-builder
description: Build or refine in-game car models and sprites in the current game's art and asset pipeline. Use for vehicle silhouettes, bodywork, glazing, wheels, ground contact, visual variants, and integrating a new playable car.
---

# Car Builder

Trace one car from its authoring source to the model or sprite shown during gameplay. A garage, thumbnail, and race can each use different assets or levels of detail. Identify which one the player sees in the reported view. For a first car, establish scale, orientation, and its ground pivot against a drivable surface in the game.

## Shape and fit

- Anchor the side view to the axle centers and the tire diameters. Set the overhangs, cowl, roof peak, and rear deck, then check the shoulder and front and rear widths in plan. Use the game's own proportions and art direction. In sprite art, judge the silhouette at gameplay pixel size and align pivots across steering or direction frames.
- For a mesh, trace a fender opening in profile and carry its lip into the well. Place the windshield and side glass together so their edges define the pillar. Check curves and panel joins under the game's lighting before adding more geometry.
- For wheels that sink, float, or clip, compare the lowest visible tread at the wheel's runtime transform with the rendered road and the collision surface at that wheel. Check the body pivot, tire radius, and suspension separately. Exercise steering and suspension travel when supported. On banked roads, measure against the local surface normal.
- For a new playable car, follow an existing car through selection and spawning. Carry across the required wheel mounts, collision shapes, materials, and detail levels. Preserve persistent roster IDs when the game uses them. Let the scope of a cosmetic change end at the affected assets.

## Review in the game

Edit the source that produces the affected asset. Follow its importer, generator, or live construction path. Check the result in the player's view and in a view that exposes the changed feature. For comparisons, match the camera, paint, pose, lighting, and scale. For a wheel or movable part, also inspect it in motion. If the runtime is unavailable, identify the preview or data check you used and what still needs an in-game check.

In the Quarter Mile / DragRacing checkout, use the [Quarter Mile car pipeline](references/quarter-mile.md) for the Blender QMC, fleet generator, roster, and capture commands.
