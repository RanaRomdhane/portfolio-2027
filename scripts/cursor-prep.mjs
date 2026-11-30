#!/usr/bin/env node
/**
 * Prepares the cursor images in /public/cursor:
 *  - removes a flat light background if an image has none transparent (flood fill from the border)
 *  - trims empty transparent padding so the cursor is not tiny
 *  - resizes: pointer/hover/sparkle 128px, labels 256px wide
 *  - finds the "click point" (the tip nearest the top-left) of pointer and hover,
 *    saved in src/generated/cursor.json for the Cursor component
 *
 *   npm run cursor:prep
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);

const dir = path.resolve("public/cursor");
if (!existsSync(dir)) process.exit(0);

async function removeFlatBg(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const at = (x, y) => (y * w + x) * 4;
  const c0 = at(2, 2);
  if (data[c0 + 3] < 250) return buf; // already transparent
  const bg = [data[c0], data[c0 + 1], data[c0 + 2]];
  const tol = 26;
  const near = (i) => Math.max(Math.abs(data[i] - bg[0]), Math.abs(data[i + 1] - bg[1]), Math.abs(data[i + 2] - bg[2])) <= tol;
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop();
    if (seen[p]) continue;
    const i = p * 4;
    if (!near(i)) continue;
    seen[p] = 1;
    data[i + 3] = 0;
    const x = p % w, y = (p / w) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

async function tip(buf) {
  // the click point = the top-left-most pixel of the BIGGEST shape (ignores small sparkles beside it)
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const solid = (p) => data[p * 4 + 3] > 160;
  const label = new Int32Array(w * h).fill(-1);
  let best = { size: 0, x: 0, y: 0 };
  for (let start = 0; start < w * h; start++) {
    if (!solid(start) || label[start] !== -1) continue;
    const stack = [start];
    label[start] = start;
    let size = 0, tx = 0, ty = 0, tsum = Infinity;
    while (stack.length) {
      const p = stack.pop();
      size++;
      const x = p % w, y = (p / w) | 0;
      if (x + y < tsum) {
        tsum = x + y;
        tx = x;
        ty = y;
      }
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
        if (q >= 0 && label[q] === -1 && solid(q)) {
          label[q] = start;
          stack.push(q);
        }
      }
    }
    if (size > best.size) best = { size, x: tx, y: ty };
  }
  return { x: +(best.x / w).toFixed(3), y: +(best.y / h).toFixed(3) };
}

/** Crops to the box of clearly visible pixels (ignores faint shadow / leftover haze). */
async function trimSolid(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 48) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return buf;
  const pad = 2;
  const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad);
  return sharp(buf).extract({ left, top, width: Math.min(w - left, x1 - x0 + 1 + pad * 2), height: Math.min(h - top, y1 - y0 + 1 + pad * 2) }).png().toBuffer();
}

const out = {};
for (const name of readdirSync(dir).filter((f) => f.endsWith(".webp"))) {
  const file = path.join(dir, name);
  let buf = await sharp(readFileSync(file)).png().toBuffer();
  buf = await removeFlatBg(buf);
  buf = await trimSolid(buf);
  const isLabel = name.startsWith("label-");
  const final = await sharp(buf)
    .resize(isLabel ? { width: 256 } : { width: 128, height: 128, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 88, alphaQuality: 95 })
    .toBuffer();
  writeFileSync(file, final);
  if (name === "pointer.webp" || name === "hover.webp") out[name.replace(".webp", "")] = await tip(final);
  const m = await sharp(final).metadata();
  console.log(`✓ ${name} ${m.width}x${m.height} ${(final.length / 1024).toFixed(0)} KB`);
}
writeFileSync("src/generated/cursor.json", JSON.stringify(out));
console.log("click points:", out);
