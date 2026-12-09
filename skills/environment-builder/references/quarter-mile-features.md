# Authoring by feature

Paths below are relative to DragRacing. Follow the example closest to the requested change.

## A new location

1. Pick a time of day, a landmark recognizable in silhouette and a small material palette. Rough in the strip-side, middle and backdrop shapes using the existing road and staging area. Drive the layout before detailing one building.
2. Append the numeric venue ID in the Rust and JS environment tables in `core/src/balance.rs` and `web/data/rules.js`. Trace `NUM_ENVS`, `ENV_IDS`, `ENV_NAMES`, `ENV_PRESETS`, `GRADE_PRESETS` and the indexed unlock/demo tables. Preserve existing indices. Use the intended availability in the track picker and keep any changes to career event assignments within the request.
3. Add the venue kit in `native/src/track.rs`, then explicitly dispatch its builder in `venue_build`. The current wildcard calls Tokyo. Audit other environment matches for fallbacks, especially terrain, staging, and the test lists that exercise rebuilt venues. Add a viewer entry in `web/src/location-views.js` and a matching thumbnail under `web/location-thumbs/`.
4. Bake the new slug. Check selection through the actual race track picker as well as the viewer. Inspect the starting line, a pass at speed and the finish. Review low and high scenery densities in the authoring checks.

## Terrain, buildings and signage

Start with the horizon line and the landmark’s footprint. Give a building a visible purpose from across the track. Highway 9’s service station in `native/src/track/raceway.rs` has separate pumps, canopy and shop with space to drive between them. `native/src/track/skyline.rs` and `vegas.rs` in the same directory show how silhouettes, setbacks and repeating facade bays distinguish large buildings. Red Rock uses shaped terrain and `web/src/red-rock.js` for broad geological bands. Keep the size and setback of rock formations coupled as their silhouettes grow.

For lettering or glazing on a flat facade, follow `facade_panel` in `native/src/track.rs`, the matching generator under `tools/tracks/`, and `web/src/frontage.js`. The material flag selects the shader and the packed detail value selects the atlas tile and face axis. Keep the atlas gutters and check the lettering from the driving direction. For example, run `python3 tools/tracks/raceway_frontages.py` after changing the shared raceway artwork. An actual recess, return wall or roof overhang gives the panel a place to sit and cast a shadow.

## Machinery and parked vehicles

Author a reusable mesh in `native/src/track/shapes/` when a primitive cannot carry the silhouette. Register it in `shapes.rs`, keep the closed geometry inside its unit culling box, and restore its metre dimensions at placement. The group number in the triangle report is `MESH_TRACK + shape ID` for a scenery form. Groups 0, 1 and 2 are the cube, cylinder and sphere. Use a common local origin for fitted material pieces. Check winding, flat normals and the shadow from the opposite side.

- **Saguaro aircraft.** The section profiles in `shapes/aircraft.rs` carry the airfoil and fuselage silhouette. The placement in `native/src/track/saguaro/` puts the aircraft together on the apron.
- **Junkyard crane and wrecks.** Follow `raceway::salvage_crane`, `props::wreck` and `shapes/salvage.rs`. Check the crawler shoes against the sprockets, the contact run against the ground and stacked shells against their support. Distant wrecks have cheaper forms.
- **Highway 9 cars.** `kit::highway_car` places the shells in `shapes/road_cars.rs`. Set the axles, wheel openings and roof profile first. Fit the glazing, lights and trim to the same profile. Use a low front three-quarter view to catch the inner chassis breaking through the hood. Cost each wheel design across four wheels per car and both verges. The marshal bar and the service badge distinguish vehicles at driving distance.

## Crowds, lighting and pavement

`native/src/track/people.rs` places the spectators and packs their appearance. `web/src/spectators.js` builds the rendered variants and applies gestures using the viewer’s race clock and car positions. Check a figure’s sleeves, hands and neck in motion and verify planted feet, shadows and reflections. `tools/tracks/spectator_atlas.py` generates the clothing artwork.

For a flat-looking lamp, inspect the housing and lens from the side, the emissive material on the lens and the light reaching the adjacent ground. The packed light grid feeds `web/src/venue-lighting.js`. When fixtures move or change emission, rebake the venue. For a flickering road reflection, watch a moving pass at the affected quality level. Inspect `web/src/road-mirror.js` for reflection coverage, resolution and mip filtering, and the decal tiers in `native/src/track.rs` for coplanar pavement. Tune bloom in `web/src/venue-bloom.js` when the glow itself is at issue.
