---
name: render-ascii-canvas
description: >-
  Render images, videos, 2D canvases, and Three.js scenes as live coloured ASCII in a browser with a dependency-free Canvas 2D engine. Use for ASCII/text-mode/terminal-style web art, animated ASCII heroes and backgrounds, image or webcam conversion, adding an ASCII view to an existing canvas, exporting ASCII frames as text or JSON, or fixing flicker, weak silhouettes, cross-origin pixel errors, and excessive animation. Supports directional Sobel edges, density shading, temporal stabilisation, responsive grids, colour or monochrome output, reduced-motion preferences, and deterministic tests. Not for FIGlet banners, static text logos, box-drawing diagrams, or offline batch conversion without a browser.
---

# Render ASCII Canvas

Use the bundled ES modules to turn any readable browser image source into a monospace character grid. The engine downsamples the source to the target grid, computes perceptual luminance and a Sobel gradient, chooses directional strokes at strong edges, uses the density ramp elsewhere, optionally stabilises cells across frames, and paints the result on Canvas 2D.

## Choose the implementation route

- **Fastest working result:** copy `assets/ascii-core.js` and `assets/ascii-canvas.js` together and use `AsciiCanvasRenderer`.
- **Existing image, video, webcam, canvas, or Three.js renderer:** keep the current scene intact and pass its canvas to `setSource()` or `start()`.
- **Custom processing:** import pure functions from `assets/ascii-core.js`; test algorithm changes without a browser.
- **Complete example:** adapt `assets/demo.html`, replacing its wave field with the user's subject rather than shipping the demo as the requested artwork.

## Minimal integration

```html
<canvas id="ascii" aria-label="ASCII version of the scene"></canvas>
<script type="module">
  import { AsciiCanvasRenderer } from "./assets/ascii-canvas.js";
  const source = document.querySelector("canvas.scene");
  const renderer = new AsciiCanvasRenderer(document.querySelector("#ascii"), { columns: 96, colored: true, stability: 0.28, maxFPS: 30 });
  renderer.start(source);
</script>
```

Wait for images to load and for video metadata before starting. For webcam video, call `video.play()` from a user gesture and request camera access only after explaining why. Serve ES modules over HTTP rather than `file://`.

## Workflow

1. **Preserve the baseline.** Capture the current scene at its target viewport. Agree on the focal subject, grid density, palette, motion, and export needs before tuning.
2. **Connect one source.** Read `references/integration.md` for media and Three.js details.
3. **Render a still first.** Call `render()` and inspect both the whole frame and a magnified crop. Increase `columns` for missing detail; decrease it when cells become illegible.
4. **Tune one variable at a time.** Start with `columns`, then `contrast`, `edgeThreshold`, `ramp`, colour, and `stability`. Keep the same source frame for comparisons.
5. **Check motion.** Raise `stability` gradually if static surfaces flicker; lower it if moving objects smear. Set `maxFPS` to the lowest appropriate rate.
6. **Verify accessibility and lifecycle.** Provide a meaningful `aria-label`; respect reduced motion; call `stop()` when removing the view; never start multiple loops for one renderer.
7. **Test exports and failure paths.** Check `toText()`, `toJSON()`, empty media, CORS-tainted input, resize, pause/resume, and reduced-motion behaviour.

## Options and tuning

| Option | Default | Guidance |
|---|---:|---|
| `columns` | `96` | Typical range 48–160. Rows follow source aspect ratio unless `rows` is set. |
| `fontSize` | `15` | Use a real monospace font; the engine measures `M` for cell width. |
| `ramp` | `" .:-=+*#%@"` | Supply at least two characters, ordered from light to dense. |
| `edgeThreshold` | `0.18` | Lower adds more directional edges; higher favours density shading. |
| `contrast` | `1.15` | Adjust gently; extreme contrast destroys midtones. |
| `stability` | `0.28` | Previous-frame weight from 0 to 0.95; high values cause motion lag. |
| `colored` | `true` | Disable for a single `foreground` colour. |
| `maxFPS` | `30` | Rendering pauses while the document is hidden. |
| `background` | `#05070a` | Use `"transparent"` for compositing over another scene. |

## Quality checks

- Reject random letters inside smooth surfaces; use density glyphs there and `-`, `|`, `/`, `\\` only for strong gradients.
- Reject a frame made mostly of the densest character; reduce contrast or choose a longer ramp.
- Preserve source colour independently of glyph density. Do not apply brightness twice.
- Use deterministic source scenes for before/after captures; the engine itself introduces no randomness.
- Do not claim webcam or video support until play, pause, ended media, permissions denial, and CORS behaviour are tested.
- Keep the original non-ASCII view available when characters would hide information needed to understand or operate the page.

## Validate changes

```bash
node --test tests/ascii-core.test.mjs
node --check skills/render-ascii-canvas/assets/ascii-canvas.js
```

Then open `assets/demo.html` through a local HTTP server and verify play/pause, density, colour, text export, and reduced motion. Add a test for every algorithm fix.

## References

Read `references/integration.md` when connecting Three.js, images, video, webcam input, exports, or application lifecycle. The implementation is independent; conceptual influences and reuse boundaries are recorded in the repository's root `NOTICE` file.
