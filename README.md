<div align="center">

**Skill Atelier · 13 public Agent Skills**

[中英文首发 / Bilingual Launch](https://sushuqiong.github.io/agent-skills-showcase/launch-2026-12.html) · [完整作品集 / Explore the Collection](https://sushuqiong.github.io/agent-skills-showcase/)

</div>

---

# Render ASCII Canvas

An independent Agent Skill and dependency-free browser engine for turning **images, videos, webcams, 2D canvases, and Three.js scenes** into live coloured ASCII.

Unlike a brightness-only converter, it combines directional Sobel edge glyphs with density shading. It also addresses production concerns that demos often skip: temporal flicker, CORS errors, reduced-motion preferences, hidden-tab rendering, media teardown, and text/JSON export.

## Highlights

- One image-source API for image, video, webcam, canvas, and Three.js
- Directional `-`, `|`, `/`, `\` edges plus configurable density ramps
- Per-cell colour or monochrome rendering on Canvas 2D
- Frame-to-frame stabilisation and configurable frame rate
- Plain-text and colour-preserving JSON export
- Reduced-motion still rendering and meaningful canvas labels
- Pure, deterministic core functions with Node tests
- No dependencies, remote fonts, build step, or network media in the demo

## Try the demo

```bash
python -m http.server 8000
```

Open `http://localhost:8000/skills/render-ascii-canvas/assets/demo.html`. The animated wave field is generated locally. Pause it, change density, toggle colour, and export the current frame.

## Use the engine

```js
import { AsciiCanvasRenderer } from "./ascii-canvas.js";
const ascii = new AsciiCanvasRenderer(document.querySelector("#ascii"), {
  columns: 96, colored: true, stability: 0.28, maxFPS: 30,
});
ascii.start(document.querySelector("canvas.scene"));
```

Read the [integration guide](skills/render-ascii-canvas/references/integration.md) for Three.js, webcam privacy, CORS, resizing, exports, and lifecycle.

## Test

```bash
node --test tests/ascii-core.test.mjs
node --check skills/render-ascii-canvas/assets/ascii-canvas.js
```

## Originality

This project uses a downsampled pixel grid, Sobel gradients, directional edge selection, temporal stabilisation, media handling, and export. No source code, documentation, demo, or image assets were copied from `viviannnl/ascii-render`. See [NOTICE](NOTICE) for attribution and [LICENSE](LICENSE) for the MIT licence.
