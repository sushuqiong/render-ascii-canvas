export const DEFAULT_CORE_OPTIONS = Object.freeze({
  ramp: " .:-=+*#%@",
  edgeThreshold: 0.18,
  contrast: 1.15,
  invert: false,
});

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function luminance(r, g, b) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function sobelAt(luma, width, height, x, y) {
  const at = (dx, dy) => luma[
    Math.min(height - 1, Math.max(0, y + dy)) * width +
    Math.min(width - 1, Math.max(0, x + dx))
  ];
  const gx = -at(-1,-1) + at(1,-1) - 2*at(-1,0) + 2*at(1,0) - at(-1,1) + at(1,1);
  const gy = -at(-1,-1) - 2*at(0,-1) - at(1,-1) + at(-1,1) + 2*at(0,1) + at(1,1);
  return { gx: gx / 4, gy: gy / 4 };
}

export function edgeGlyph(gx, gy) {
  const angle = (Math.atan2(gy, gx) + Math.PI / 2 + Math.PI * 2) % Math.PI;
  if (angle < Math.PI / 8 || angle >= Math.PI * 7 / 8) return "-";
  if (angle < Math.PI * 3 / 8) return "/";
  if (angle < Math.PI * 5 / 8) return "|";
  return "\\";
}

export function selectGlyph(luma, gx, gy, options = {}) {
  const settings = { ...DEFAULT_CORE_OPTIONS, ...options };
  if (!settings.ramp || settings.ramp.length < 2) throw new Error("ramp must contain at least two characters");
  const adjusted = settings.invert ? 1 - luma : luma;
  const value = clamp((adjusted - 0.5) * settings.contrast + 0.5);
  if (Math.hypot(gx, gy) >= settings.edgeThreshold) return edgeGlyph(gx, gy);
  const index = Math.min(settings.ramp.length - 1, Math.round(value * (settings.ramp.length - 1)));
  return settings.ramp[index];
}

export function cellsFromRgba(data, width, height, options = {}) {
  if (data.length !== width * height * 4) throw new Error("RGBA buffer size mismatch");
  if (width < 1 || height < 1) throw new Error("Grid dimensions must be positive");
  const luma = new Float32Array(width * height);
  for (let i = 0; i < width * height; i += 1) {
    const o = i * 4;
    luma[i] = luminance(data[o], data[o+1], data[o+2]) * data[o+3] / 255;
  }
  const cells = new Array(width * height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const i = y * width + x, o = i * 4, { gx, gy } = sobelAt(luma, width, height, x, y);
    cells[i] = { char:selectGlyph(luma[i],gx,gy,options), r:data[o],g:data[o+1],b:data[o+2],luma:luma[i],gx,gy };
  }
  return cells;
}

export function stabilizeCells(next, previous, stability = 0, options = {}) {
  const amount = clamp(stability, 0, 0.95);
  if (!previous || previous.length !== next.length || amount === 0) return next;
  return next.map((cell, i) => {
    const old = previous[i], mix = (a,b) => a*(1-amount)+b*amount;
    const value = mix(cell.luma,old.luma), gx = mix(cell.gx,old.gx), gy = mix(cell.gy,old.gy);
    return { ...cell,char:selectGlyph(value,gx,gy,options),r:Math.round(mix(cell.r,old.r)),g:Math.round(mix(cell.g,old.g)),b:Math.round(mix(cell.b,old.b)),luma:value,gx,gy };
  });
}

export function cellsToText(cells, width, height) {
  if (cells.length !== width * height) throw new Error("Cell buffer size mismatch");
  const rows = [];
  for (let y=0;y<height;y+=1) rows.push(cells.slice(y*width,(y+1)*width).map((cell)=>cell.char).join(""));
  return rows.join("\n");
}
