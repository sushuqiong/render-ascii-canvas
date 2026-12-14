# Integration guide

## Images

Wait for `img.decode()` or the `load` event before calling `render(img)`. Cross-origin media requires appropriate `Access-Control-Allow-Origin` headers and `crossOrigin = "anonymous"` before setting `src`. A canvas becomes unreadable after drawing non-CORS-approved media; no client-side option can bypass that restriction.

## Video and webcam

Wait for `loadedmetadata` so video dimensions are available. Start playback from a user gesture where required.

```js
const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
video.srcObject = stream;
await video.play();
renderer.start(video);
// On teardown:
renderer.stop();
stream.getTracks().forEach((track) => track.stop());
```

Explain the camera request first, do not record or upload frames implicitly, and stop every track on teardown. Test denied permission and ended streams.

## Existing 2D or Three.js canvas

Draw the original scene first, then call `renderer.render(sourceCanvas)`. Keep the existing camera, controls, and renderer:

```js
function animate(time) {
  threeRenderer.render(scene, camera);
  ascii.render(threeRenderer.domElement);
  requestAnimationFrame(animate);
}
```

Avoid two independent animation loops when one scheduler can update both views. For `preserveDrawingBuffer: false`, render ASCII immediately after the Three.js draw in the same task.

## Grid and resizing

The default row calculation compensates for monospace cells being taller than they are wide. Set `rows` explicitly for a fixed terminal grid. After changing `columns` or `rows`, clear `renderer.previous` to avoid blending cells from different grid geometry.

## Exports

- `toText()` returns newline-separated rows without colour.
- `toJSON()` returns dimensions, frame number, and per-cell character/RGB data.
- `downloadText()` creates a temporary object URL and revokes it after the download starts.

Export on demand rather than embedding large frame arrays in application code.

## Motion and accessibility

`start()` renders one still frame when `prefers-reduced-motion: reduce` matches. While the document is hidden, the built-in loop skips rendering. Call `stop()` on component unmount and avoid retaining media streams or source elements unnecessarily.

## Debugging

- **Blank output:** verify media dimensions, source draw order, and that `render()` runs after the source draw.
- **CORS error:** fix media headers; do not retry pixel reads in a loop.
- **Flicker:** use a fixed test frame, then increase `stability` modestly.
- **Laggy motion:** reduce `stability`, `columns`, or `maxFPS` according to the symptom.
- **Stretched shapes:** let rows follow aspect ratio or adjust the explicit row count.
