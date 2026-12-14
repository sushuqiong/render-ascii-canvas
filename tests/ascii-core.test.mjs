import test from "node:test";
import assert from "node:assert/strict";
import { cellsFromRgba, cellsToText, edgeGlyph, luminance, selectGlyph, sobelAt, stabilizeCells } from "../skills/render-ascii-canvas/assets/ascii-core.js";

test("luminance uses perceptual channel weights", () => {
  assert.ok(Math.abs(luminance(255,255,255)-1)<1e-12);
  assert.equal(luminance(0,0,0),0);
  assert.ok(luminance(0,255,0)>luminance(255,0,0));
});
test("edgeGlyph maps gradient directions to tangent strokes", () => {
  assert.equal(edgeGlyph(1,0),"|"); assert.equal(edgeGlyph(0,1),"-");
  assert.equal(edgeGlyph(1,1),"\\"); assert.equal(edgeGlyph(1,-1),"/");
});
test("selectGlyph separates flat shading from edges", () => {
  assert.equal(selectGlyph(0,0,0)," "); assert.equal(selectGlyph(1,0,0),"@");
  assert.equal(selectGlyph(0.5,1,0),"|"); assert.equal(selectGlyph(1,0,0,{invert:true})," ");
});
test("cellsFromRgba returns one coloured cell per grid position", () => {
  const rgba=new Uint8ClampedArray([0,0,0,255,255,255,255,255,0,0,0,255,255,255,255,255]);
  const cells=cellsFromRgba(rgba,2,2,{edgeThreshold:2});
  assert.equal(cells.length,4); assert.equal(cells[3].r,255); assert.equal(cellsToText(cells,2,2).split("\n").length,2);
});
test("sobelAt handles grid boundaries without reading outside", () => {
  const result=sobelAt(new Float32Array([0,0,0,1]),2,2,0,0);
  assert.ok(Number.isFinite(result.gx)); assert.ok(Number.isFinite(result.gy));
});
test("stabilizeCells blends toward the previous frame", () => {
  const cell={char:"@",r:255,g:255,b:255,luma:1,gx:0,gy:0};
  const old={char:" ",r:0,g:0,b:0,luma:0,gx:0,gy:0};
  const result=stabilizeCells([cell],[old],0.5)[0];
  assert.equal(result.r,128); assert.ok(result.luma>0.49&&result.luma<0.51);
});
test("invalid ramps and buffers fail clearly", () => {
  assert.throws(()=>selectGlyph(0.5,0,0,{ramp:"x"}),/at least two/);
  assert.throws(()=>cellsFromRgba(new Uint8ClampedArray(),2,2),/size mismatch/);
});
