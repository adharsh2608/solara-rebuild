# Cinexphere — website

A working rebuild of a 3D product-commerce landing page. The original was analysed with REA (accessibility tree, bundle content, CDP-driven captures). This is a separate implementation: none of the template's code, 3D model or images are used.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/
```

## Structure
| File | Role |
|---|---|
| `index.html` | Page shell: hero, promise, engineering, materials, specs, qualities, subscribe, final, footer, bag drawer, checkout modal |
| `src/content.js` | All copy (written to the Cinexphere brand guidelines), finishes, specs, and the photo each hero chapter shows |
| `src/assets/cinexphere-logo.png` | Official primary logo (charcoal band), extracted from the brand guidelines PDF |
| `src/photo-viewer.js` | Photo viewer: drag, ←/→ or the rotate buttons step through the product photos |
| `src/assets/views/` | Walk-around product photos (01–06), listed in `productViews` in `src/content.js` |
| `src/assets/gallery/` | Gallery and bag thumbnail photos, imported in `src/content.js` |
| `src/store.js` | Bag state in localStorage (max 9 per finish), demo checkout reference; name and email are never stored |
| `src/main.js` | Rendering, scroll-driven hero chapters, configurator, bag, checkout validation, newsletter, sticky buy bar, focus-trapped dialogs |
| `src/styles.css` | Design tokens and responsive layout |

## Behaviour
- The hero is pinned for 5 chapters. Scroll progress drives the photo shown, the background word and the chapter progress bars; clicking a chapter jumps to it.
- Each photo viewer supports drag, ←/→ to change angle, Home to reset, and has rotate/reset buttons. Hero chapters pick a photo through `view` in `chapters`.
- The finish choice updates the buy bar, bag and final summary (photos are the same for every finish).
- The bag can change a line's finish (lines of the same finish merge), change quantity and remove lines. It persists across reloads.
- Checkout preview validates the form, then creates a `SOL-XXXXXXXX` demo reference that can be reopened from the empty bag.
- Nothing is charged or sent anywhere. To make it real, replace `store.completePreview` with a call to your payment or order API.

To add or reorder angles, edit `productViews` in `src/content.js` (any number of photos works).

## Brand guidelines applied
Copy and typography follow *Cinexphere Brand Design Guidelines v1.0*. Its colour palette is intentionally **not** applied; the logo keeps its official colours.
- **Type:** Montserrat for Display (caps, 48px, +0.08em) and H2 (28px, +0.02em); Inter for H3 (Semibold 20px), body (16px/1.5), captions (14px), labels/nav (Medium caps 12px, +0.12em) and buttons (Medium 16px, +0.02em).
- **Copy:** the seven services by their exact names and in order; the seven company guidelines; the tagline and commitment line word for word; tone written as "we"/"you", with no exclamation marks or hype.
- **Logo:** the primary charcoal-band artwork, never retyped. It is at least 160px wide, with clear space at least the height of the "C".

**Before publishing:** set the real price (`commerce.price`) and confirm the finishes. Only Cherry appears in the photos; Piano Black and Walnut are placeholders.
