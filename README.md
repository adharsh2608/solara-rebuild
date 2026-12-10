# SOLARA HALO S1 — rebuild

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
| `src/content.js` | All copy, finishes (with 3D colours), specs, and per-chapter hero camera poses. Edit this file to rebrand |
| `src/speaker.js` | Procedural three.js speaker (woven-mesh canvas textures, knurled crown, radiator pads) and the interactive `Viewer` |
| `src/assets/gallery/` | Gallery and bag thumbnail photos, imported in `src/content.js` |
| `src/store.js` | Bag state in localStorage (max 9 per finish), demo checkout reference; name and email are never stored |
| `src/main.js` | Rendering, scroll-driven hero chapters, configurator, bag, checkout validation, newsletter, sticky buy bar, focus-trapped dialogs |
| `src/styles.css` | Design tokens and responsive layout |

## Behaviour
- The hero is pinned for 5 chapters. Scroll progress drives the model pose, the background word and the chapter progress bars; clicking a chapter jumps to it.
- Each 3D view supports drag, ←/→ to rotate, ↑/↓ to tilt, Home to reset, and has rotate/reset buttons.
- The finish choice updates all three 3D views, the buy bar and the final summary.
- The bag can change a line's finish (lines of the same finish merge), change quantity and remove lines. It persists across reloads.
- Checkout preview validates the form, then creates a `SOL-XXXXXXXX` demo reference that can be reopened from the empty bag.
- Nothing is charged or sent anywhere. To make it real, replace `store.completePreview` with a call to your payment or order API.

To use a real product scan, load a `.glb` with `GLTFLoader` in `createSpeaker()` and keep the `setFinish` material mapping.
