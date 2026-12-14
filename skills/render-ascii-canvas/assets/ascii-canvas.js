import { cellsFromRgba, cellsToText, stabilizeCells } from "./ascii-core.js";

export class AsciiCanvasRenderer {
  constructor(canvas, options = {}) {
    if (!canvas?.getContext) throw new Error("A destination canvas is required");
    this.canvas = canvas;
    this.options = { columns:96,rows:null,fontSize:15,fontFamily:"ui-monospace, SFMono-Regular, Consolas, monospace",background:"#05070a",foreground:"#e6edf3",colored:true,maxFPS:30,stability:0.28,...options };
    this.context = canvas.getContext("2d");
    this.buffer = document.createElement("canvas");
    this.bufferContext = this.buffer.getContext("2d", { willReadFrequently:true });
    this.source = null; this.cells = []; this.previous = null; this.frame = 0; this.running = false; this.lastTime = 0;
    this.canvas.setAttribute("role", "img");
    if (!this.canvas.hasAttribute("aria-label")) this.canvas.setAttribute("aria-label", "Live ASCII rendering");
  }
  setSource(source) {
    if (!source) throw new Error("An image, video, or canvas source is required");
    this.source = source; this.previous = null; return this;
  }
  dimensions(source = this.source) {
    const width = source.videoWidth || source.naturalWidth || source.width;
    const height = source.videoHeight || source.naturalHeight || source.height;
    if (!width || !height) throw new Error("Source dimensions are not available yet");
    const columns = Math.max(8, Math.round(this.options.columns));
    const rows = this.options.rows || Math.max(4, Math.round(columns * height / width * 0.5));
    return { columns, rows };
  }
  render(source = this.source) {
    if (!source) throw new Error("Call setSource() before render()");
    this.source = source;
    const { columns, rows } = this.dimensions(source);
    this.buffer.width = columns; this.buffer.height = rows;
    this.bufferContext.drawImage(source, 0, 0, columns, rows);
    let pixels;
    try { pixels = this.bufferContext.getImageData(0,0,columns,rows); }
    catch (error) { throw new Error("Cannot read source pixels. Serve media with CORS enabled.", { cause:error }); }
    const next = cellsFromRgba(pixels.data,columns,rows,this.options);
    this.cells = stabilizeCells(next,this.previous,this.options.stability,this.options);
    this.previous = this.cells; this.paint(columns,rows); this.frame += 1; return this.cells;
  }
  paint(columns, rows) {
    const { fontSize,fontFamily,background,foreground,colored } = this.options;
    const dpr = Math.min(globalThis.devicePixelRatio || 1,2);
    this.context.font = `${fontSize}px ${fontFamily}`;
    const cellWidth = Math.max(1,this.context.measureText("M").width), cellHeight = fontSize*1.08;
    const cssWidth = Math.ceil(columns*cellWidth), cssHeight = Math.ceil(rows*cellHeight);
    if (this.canvas.width !== Math.ceil(cssWidth*dpr) || this.canvas.height !== Math.ceil(cssHeight*dpr)) {
      this.canvas.width = Math.ceil(cssWidth*dpr); this.canvas.height = Math.ceil(cssHeight*dpr);
      this.canvas.style.width = `${cssWidth}px`; this.canvas.style.height = `${cssHeight}px`;
    }
    this.context.setTransform(dpr,0,0,dpr,0,0); this.context.font = `${fontSize}px ${fontFamily}`; this.context.textBaseline = "top";
    if (background === "transparent") this.context.clearRect(0,0,cssWidth,cssHeight);
    else { this.context.fillStyle = background; this.context.fillRect(0,0,cssWidth,cssHeight); }
    for (let y=0;y<rows;y+=1) for (let x=0;x<columns;x+=1) {
      const cell = this.cells[y*columns+x]; if (cell.char === " ") continue;
      this.context.fillStyle = colored ? `rgb(${cell.r} ${cell.g} ${cell.b})` : foreground;
      this.context.fillText(cell.char,x*cellWidth,y*cellHeight);
    }
  }
  start(source = this.source) {
    this.setSource(source);
    const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { this.render(); return this; }
    this.stop(); this.running = true;
    const loop = (time) => {
      if (!this.running) return;
      const interval = 1000/Math.max(1,this.options.maxFPS);
      if (!document.hidden && time-this.lastTime >= interval) { this.render(); this.lastTime = time; }
      this.request = requestAnimationFrame(loop);
    };
    this.request = requestAnimationFrame(loop); return this;
  }
  stop() { this.running=false; if(this.request) cancelAnimationFrame(this.request); return this; }
  toText() { const {columns,rows}=this.dimensions(); return cellsToText(this.cells,columns,rows); }
  toJSON() {
    const {columns,rows}=this.dimensions();
    return {version:1,columns,rows,frame:this.frame,cells:this.cells.map(({char,r,g,b})=>({char,r,g,b}))};
  }
  downloadText(filename="ascii-frame.txt") {
    const url=URL.createObjectURL(new Blob([this.toText()],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a"); link.href=url; link.download=filename; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
  }
}
export { cellsFromRgba,cellsToText,edgeGlyph,luminance,selectGlyph,sobelAt,stabilizeCells } from "./ascii-core.js";
