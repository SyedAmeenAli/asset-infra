# Asset Infra website

A static, eight-page site for Asset Infra, a turnkey construction firm in Hyderabad. No backend.

## See it

Open `index.html` in a browser, or upload this folder to any web host. On GitHub: Settings, Pages, "Deploy from a branch", `main`, `/ (root)`.

## Change it

Edit the source, then run `npm install` once and `npm run build`. The build writes the `.html` files in the main folder, so do not edit those directly.

| To change | Edit |
| --- | --- |
| Text on a page | `src/pages/` (one file per page) |
| Captions on the building film and the brick wall | `STAGES` and `TXT` in `src/motion.js` |
| Menu, footer, photo credits | `src/layout.html` |
| Rates, quantities, phone and email used by the bill and the message form | `src/data.js` |
| Floor plan: walls, rooms, doors, furniture | `src/plan.js` |
| Colours, type, layout | `assets/site.css` |
| Scroll effects and page transitions | `src/motion.js` |

The phone number and email also appear as plain text in `src/layout.html` and `src/pages/`.
Visitors who have turned animations off on their device see the finished pages without movement.

## The renders

Every picture of the building is a Blender 4.5 render, made by script from `src/plan.js`, so the drawings and the pictures share the same sizes.

| Pictures | Script in `tools/blender/` |
| --- | --- |
| `assets/film/l`, `assets/film/s`: 96 frames of the build, for wide screens and phones | `film.py`, then `film_webp.py` |
| `assets/film/hero`, `mid`, `dusk` | `film.py` with one frame, `day` or `dusk` |
| `assets/rooms/` | `room.py` |
| `assets/stages/`, `assets/floor/` | `building.py`, `floor.py`, then `to_webp.py` |

```
cd tools/blender
node export-plan.mjs
python fetch_assets.py
blender -b --factory-startup --python film.py -- r/film 1600 1000 40 96
python film_webp.py r/film ../..
```

The film takes about 30 minutes on a laptop graphics card.

## Credits

- Materials, sky, trees and most furniture: [Poly Haven](https://polyhaven.com), CC0
- Desk, office chair, toilet and basin models: [Pascal Editor](https://github.com/pascalorg/editor), MIT
- Typeface: Mona Sans, SIL Open Font License
- Motion: [GSAP](https://gsap.com) (standard no-charge licence) and [Lenis](https://github.com/darkroomengineering/lenis) (MIT)
- Photos: listed with their licences in the page footer
