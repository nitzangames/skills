# Original car identities

## Separate research from the product

Keep real references, dimensions, photo links, inspiration names and any research notes together in private authoring files keyed by vehicle ID. Exclude the reference mapping and photos from runtime imports, public directories, bundles, asset manifests and shipped source maps. Maintain one fictional catalog keyed by that same ID. Both the showroom and gameplay should resolve their badge, make, model, trim, display text and share slug from it.

Choose an invented name with its own sound and silhouette. Avoid minor spelling changes, translations of the original name, abbreviations of the real make, copied trim hierarchies and recognizably similar graphic treatments. Keep distinct generations and related models consistent within the fictional make. Preserve established fictional names that meet these requirements. Do not silently change IDs or save keys to match the new label.

## Draw the mark once

Use an existing fictional project marque or design a fresh motif, letterform, palette and badge outline. Start from the invented identity. Avoid tracing the source logo or recycling its distinctive enclosing shape, mascot, heraldry, color layout, typography or racing graphics. Design original paint and sponsor artwork too.

The included module contains three example designs. Avelune Serava uses a folded fan, Brasken Redwake a pair of cut rails and Taviko Kipra a bent ribbon. These are optional design studies. They have not been checked for name availability. Keep a consistent emblem across a make and adapt the mounting hardware, finishes and dimensions to each application.

[marques.js](../assets/src/builder/marques.js) supplies editable outlines, an SVG renderer for UI and a beveled Three.js badge for model surfaces. Copy only the needed designs. A sample public catalog entry and badge use the same key.

```js
import { marques, makeBadge, badgeSVG } from './builder/marques.js'
import { finishes, satin } from './builder/finishes.js'

const M = finishes()
const entry = { id: 'q17', make: 'avelune', model: 'Serava', trim: 'Meridian' }
const mark = marques[entry.make]
const label = [mark.name, entry.model, entry.trim].filter(Boolean).join(' ')
const icon = badgeSVG(mark)
const enamel = satin(mark.accent, 0.24, 0.22)
const badge = makeBadge(mark, M.chrome, enamel, 0.084)
```

The width is in metres before the small edge bevel. Center the badge on its mount with local +Z pointing outward. Match the surface tangent, bend the base to fit curved panels and check for floating edges and flicker from a grazing angle. Place lettering after mirroring. Keep badge meshes separate from body batching so their detail policy survives. On center caps, steering hubs or small trim, scale and simplify the same mark. Use the SVG next to the fictional name, with an accessible name on the control.

## Verify the shipped result

- Inspect front and rear, fenders, hood, sill plates, grills, wheel centers, calipers, tires, steering wheel, seats, instruments, key art, windows, license plates and all paint options. Check brand-shaped recesses, glyphs, decals, geometry, texture maps and supplier marks. A painted-over emblem can remain visible in reflections.
- Generate LODs, lighting, thumbnails, exported images, preview cards and fallback stills after changing geometry or graphics. Confirm every variant still shows the fictional identity. For a distant badge that falls below a pixel, use the same simplified mark or omit it.
- Test menus, filters, titles, accessibility labels, image downloads, loading states, URLs, link previews and metadata. Search built files and filenames, including emitted chunk and texture names, for the private reference terms and old model codes. Inspect images and rendered geometry separately. Keep this audit list out of the release.
