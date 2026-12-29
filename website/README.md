# The _obiekt website

The code behind the _obiekt site: the wall drawn live, every part on its own, and "Design your own". Plain HTML, CSS and JavaScript with WebGL2, and no libraries.

## Run it

From the top of the repo:

```
sh website/build.sh
python3 -m http.server 8000 -d _site
```

Then open http://localhost:8000. The build only copies files: the site, plus the part downloads from `downloads` and `drafts`.

## What is where

| File | What it does |
|---|---|
| `index.html` | The page and its styles. |
| `wall.js` | Draws everything: light through the day, shadows, outlines and the drawing styles. |
| `site.js` | Scrolling, the camera, the time of day, pointing and clicking, the parts list and downloads. |
| `moves.js` | How each object on the wall moves. |
| `screen.js` | The screen on the desk and its icon editor. |
| `sound.js` | Sounds, made on the spot, and the mute button. |
| `books.js`, `books.json` | Covers for records and books, and what each one is. |
| `objects.json` | What each object on the wall is, who made it, and a link. |
| `builder.html`, `builder.js`, `builder-shapes.json` | "Design your own". It loads when someone opens it. |
| `room.js`, `room.css`, `room/` | The grid of renders. |
| `shapes.json`, `hero.json` | The parts and the big wall as simplified shapes, made from the STEP files and a 3D scene. |
| `order.js`, `order.json`, `order/` | The order guide for a design: what to have made, what to buy, and a zip of every file. |
| `needs.json` | What each part needs that is bought, with links. |
| `models.json` | Which download belongs to which part and width, and whether it is a draft. |
| `paints.json` | RAL Classic colors: name, number and an approximate screen color. |
| `i18n.js` | Polish and English. The page is written in English; in Polish mode each text is swapped for its entry in this file. PL/EN buttons sit under Sizes. |
| `guide/` | The install guide, as pictures. |
| `counts.js` | Counts visits without cookies, only on groma.callil.com. |

## License

Use it, change it, sell it. If you publish a changed version, on a website too, share your changes under the same license.

The code is under the [GNU AGPL v3](LICENSE), copyright 2026 github.com/callil. The parts have their own license that asks the same, [CERN-OHL-S v2](../LICENSE).

Neither license covers the original Groma name and logo, the renders in `room/`, or the works shown on the wall. Those objects, books and records belong to the people named in `objects.json` and `books.json`; the versions here are drawings of them.

Paint colors are RAL Classic. RAL publishes no screen values, so the hex codes in `paints.json` are common approximations; check a real RAL sample before you order paint.
