# From axle centers to finished bodywork

## Lay out the car

Use metres, +Y up, X along the car from nose to tail and Z across it. Ground is Y = 0. Convert to the target engine's axes once at the model root. In an existing project, retain its conventions.

For a worked example, consider a compact two-seat coupe. These are design choices. Replace them with the subject's dimensions when available.

| Feature | Example |
| --- | --- |
| Axle centers along X | Front −1.24 m, rear +1.24 m |
| Front and rear overhang | 0.84 m and 0.92 m |
| Nose and tail along X | −2.08 m and +2.16 m |
| Width excluding mirrors | 1.84 m |
| Front and rear track | 1.54 m and 1.56 m |
| Tire section width | 0.225 m |
| Loaded tire radius | 0.31 m |
| Sill clearance and roof height | 0.14 m and 1.28 m |

Place the four hubs at `[axleX, loadedRadius, ±track/2]`. The rear outer tire face lies at `0.78 + 0.225/2 = 0.8925` m from the centerline. At a 0.92 m half-width that leaves 27.5 mm before the outer skin. Check the actual local panel width, liner and moving wheel envelope. The widest point of the car can be elsewhere.

For a tire specified by section width in mm, aspect ratio in percent and rim diameter in inches, estimate its unloaded radius in mm as `rimInches * 12.7 + sectionMM * aspectPercent / 100`. Measure loaded contact separately. At runtime project the vector from the road contact point to the lowest tread point onto the local road normal. Positive values indicate a gap and negative values indicate penetration. Check suspension, pivot and rendered road height before resizing a wheel.

## Draw the surfaces

1. Plot the hood center, fender peaks, beltline, sill, cowl, roof and rear deck in profile. Plot the outer width and cabin inset in plan. Add stations at curvature changes, including the windshield feet and the ends of any flat roof run.
2. At each station draw a half-section crossing the center, shoulder, belt and sill. Sample corresponding sections at matching parameters. Connect adjacent rows with triangles. For a smooth transition match the edge position and tangent on both panels. Split vertices at a hard crease so the two faces can have different normals. Mirror across Z and reverse triangle winding on the reflected side.
3. Build a separate patch for a concave intake, overhanging lip or any part where the same height has two widths. Fit trim to points sampled on the finished panel. Sweep a bright light along the shoulder and check for kinks before adding more subdivisions.
4. To export OBJ directly, emit one `v x y z` per vertex and one `f a b c` per triangle with one-based indices. Reference the material file with `mtllib`, group faces under `usemtl` and define each `newmtl` with a matching name and diffuse `Kd` color. Check for non-finite positions, invalid indices, zero-area faces and inverted normals. Reopen the export to verify its orientation and material paths.

### Example of an indexed hood

This plain JavaScript example produces one crowned panel with 561 vertices and 1,024 upward-facing triangles. The first and last columns form the fender joints. Reuse their positions for the neighboring panels and change the curves to match the subject.

```js
function hood(rows = 32, cols = 16) {
  const vertices = [], faces = []
  for (let i = 0; i <= rows; i++) {
    const t = i / rows
    const x = -1.96 + 1.39 * t
    const halfWidth = 0.57 + 0.10 * t + 0.04 * Math.sin(Math.PI * t)
    const centerY = 0.69 + 0.13 * t + 0.035 * Math.sin(Math.PI * t)
    for (let j = 0; j <= cols; j++) {
      const s = 2 * j / cols - 1
      vertices.push([x, centerY - 0.038 * s * s, halfWidth * s])
      if (i === 0 || j === 0) continue
      const d = vertices.length - 1, b = d - cols - 1
      faces.push([b - 1, b, d - 1], [b, d, d - 1])
    }
  }
  return { vertices, faces }
}
```

Indices here start at zero. Add one to each index when writing OBJ. To check winding, take the cross product of the second and third vertices relative to the first vertex of each triangle. Its Y component should be positive across this panel.

## Cut openings and add depth

- **Arches.** For a round arch with vertical legs, evaluate `hypot(x - axleX, max(0, y - hubY)) - archRadius` on the body surface. Clip triangles at zero, retaining the positive side. Reuse each edge intersection for both adjacent triangles. Follow that boundary inward to form the rolled lip and wheel well. Inspect at full steering lock and maximum compression.
- **Glass.** Lay out the windshield base and front corner of the door glass together. Use the gap to form the pillar, then carry its edges into the roof rail. Cut away the body under each pane and recess its seal. Leave space for the dash, steering wheel, seats, console and door tops. Check glass layering at shallow angles against a bright background.
- **Lights.** Cut the housing from the panel outline. Build a dark backing, bezel, reflector or projector, emitter and clear cover. Wrap the whole assembly around the corner with the fascia. For a lifting lamp, derive the lid from the hood surface and pivot the housing, optics and lid together. Check closed, half-raised and open poses.
- **Wheels.** Center the steering pivot on the steering axis and put tire, spokes, rotor and hub under the spin pivot. Attach the caliper to the steering assembly outside the spin group. Check wheel orientation on both sides and keep resting tire deformation in road space.
- **Finish.** Separate paint, glass, rubber, metal and emissive materials. Inset gaps or cut them into a single surface to avoid overlapping faces. Keep lettering readable on both sides. Inspect under soft daylight and with a narrow highlight moving across the panels.


## Use the Three.js helpers

The [coupe constructor](../assets/src/car.js) shows how the surface functions, wheels and materials fit together. The demo keeps the canopy opaque to make the exterior easy to edit. For a visible cabin, trim the deck under the windshield and roof, add the interior and use the glass material.

- [shape.js](../assets/src/builder/shape.js) supplies splines, patches, tubes, ribbons, lathes and batching. `patch(root, mat, n, m, fn, trim, reverse)` samples a surface. Return a three-element point from `fn(u, v)`. The optional trim function receives that point, u and v. It retains nonnegative distances. Use the minimum of several distances for multiple openings. Batch opaque parts only within one rigid assembly.
- [sections.js](../assets/src/builder/sections.js) interpolates sorted `[x, value, optionalSlope]` stations. Its upper surface runs from centerline to shoulder, and its side surface takes body-space height. Split the body into additional patches where the same section has multiple heights or widths. Use `invert` only on an increasing branch.
- [wheels.js](../assets/src/builder/wheels.js) takes front then rear records with `{ x, y, track, tire, width, arch }`. Tire and arch are radii. The helper locates each hub origin on the outboard face. For steering, place a parent at the intended pivot and preserve the wheel's world transform. Supply `wheelFace(wheel, M, { front, rim, dark, alloy })` in the options to build custom spokes and return the positive axial inset in metres. For moving wheels remove the resting tread flattening and apply any deformation in road space.
- [finishes.js](../assets/src/builder/finishes.js) creates the paint, glazing and trim palette. For solid paint leave `M.livery.mode.value` at zero. The sample shader assumes a stationary car at the origin. In a moving scene transform the paint coordinates from world space back to car space.
- [studio.js](../assets/src/studio.js) generates an environment and contact shadows for two axles. Call the returned `resize()` after adjusting the drawing buffer. Compare with identical exposure, tone mapping, lighting, camera and pose before attributing a difference to geometry.
