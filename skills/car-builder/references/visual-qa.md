# Visual review in the studio and game

## Compare to the target

For each realistic build, open the actual references beside current profile, front, rear, front and rear three-quarter and overhead renders wherever matched views are available. Match projection, pose, framing and scale. Use unmatched views to inspect construction and flag their limits. Record the largest discrepancy, correct the source and capture again. Keep the final comparisons accessible locally.

1. In neutral clay, check the silhouette, stance, negative spaces, panel breaks and the landmarks established during research. Correct major proportion errors before adding trim.
2. In the final materials, move a grazing highlight across the panels. Check pillar feet, fender lips and returns, glass edges, lamp recesses, undercuts and rear supports. Orbit slowly to expose doubled reflections, flickering coplanar faces, seams, floating parts, glass sorting errors and shadows that move with the camera.
3. Inspect the driver or rider from outside and at seat height where applicable. Check seat position, hands, helmet clearance and visibility through glass. Exercise lights, steering, retractable parts and suspension. Inspect wheels and moving panels both stationary and in motion.
4. For sprite work, compare silhouettes, pivots, contact shadows and wheel motion at the actual display size across adjacent frames. Check the game background for halos and clipping.

## Check the actual player view

- Confirm which asset is loaded. Compare matching frames with camera, lighting, paint, pose, scale and environment held fixed. Include a close-up exposing the change and representative chase, opponent or event views as appropriate. Check the transition from preview into play.
- For floating or sunk tires, compare the lowest visible tread at each runtime wheel transform to both the rendered road and the collision surface. Measure along the local road normal on banks. Isolate pivot, tire radius and suspension offsets. Check full travel and steering clearances.
- At the intended resolution, move across each LOD threshold in both directions. Verify the active draw geometry and count triangles with the same visible parts at every level. Look for popping, repeated switching, disappearing trim and changes to paint, glass, wheel pose, driver or lamps. Inspect headlight, wheel and body highlights in close-up to diagnose discrepancies.
- Check the shipped identity in the rendered art and generated output. For a viewer, test controls, resizing and the production build. When the game or target hardware is unavailable, identify the preview or data check used and the checks still outstanding.

## Record the result

Keep one entry per vehicle in the project's review notes. Link reference and render pairs privately, identify the in-game view and level shown, and record fixes, intentional departures and unresolved checks. A useful entry tells the next reviewer which camera and build reproduce the result. Distinguish reference comparisons from before-and-after captures of two game revisions.
