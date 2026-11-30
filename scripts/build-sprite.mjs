#!/usr/bin/env node
/**
 * Turns the Google Flow bunny video into the cursor-tracking sprite strip.
 *
 *   npm run build:sprite -- path/to/bunny.mp4
 *
 * Steps:
 *  1. Extract every frame with ffmpeg (bundled via ffmpeg-static).
 *  2. Auto-crop to the bunny (bounding box of non-background pixels, with padding).
 *  3. Measure motion between frames (MSE) to find the "holds" (left look, right look)
 *     and the continuous head turn between them. Sample ~33 frames evenly along that turn.
 *  4. Find a blink near the end of the clip for the idle blink.
 *  5. Remove the background with a flood fill from the border (keeps a white hoodie/shirt).
 *  6. Write public/hero/sheet.webp (<= 16,368 px wide) + public/hero/manifest.json.
 *
 * Options (all optional):
 *   --frames=33        number of tracking frames
 *   --width=480        width of one frame in the sheet
 *   --from=N --to=N    force the first/last video frame of the head turn (see printed holds)
 *   --idle=N           force the camera-facing video frame
 *   --blink=a,b        force blink video frames (or --blink=none)
 *   --reverse          flip direction if the bunny looks the wrong way
 *   --tol=22           background tolerance (0-255) for the flood fill
 *   --keep-bg          don't remove the background
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import sharp from "sharp";

const args = Object.fromEntries(
  process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const video = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!video || !existsSync(video)) {
  console.error("Usage: npm run build:sprite -- path/to/bunny.mp4 [--frames=33] [--from=N --to=N --idle=N] [--reverse]");
  process.exit(1);
}

const N = Number(args.frames || 33);
const MAX_W = 16368;
const TOL = Number(args.tol || 22);
const tmp = path.join(os.tmpdir(), `bun-sprite-${Date.now()}`);
mkdirSync(tmp, { recursive: true });
const outDir = path.resolve("public/hero");
mkdirSync(outDir, { recursive: true });

console.log("1/6 extracting frames…");
execFileSync(ffmpegPath, ["-loglevel", "error", "-i", video, "-vsync", "0", path.join(tmp, "f_%04d.png")]);
const files = readdirSync(tmp).filter((f) => f.endsWith(".png")).sort().map((f) => path.join(tmp, f));
console.log(`   ${files.length} frames`);

const meta = await sharp(files[0]).metadata();
const W0 = meta.width, H0 = meta.height;

// background colour = median of the four corners of frame 0
const raw0 = await sharp(files[0]).removeAlpha().raw().toBuffer();
const px = (b, x, y, w) => { const i = (y * w + x) * 3; return [b[i], b[i + 1], b[i + 2]]; };
const corners = [px(raw0, 2, 2, W0), px(raw0, W0 - 3, 2, W0), px(raw0, 2, H0 - 3, W0), px(raw0, W0 - 3, H0 - 3, W0)];
const bg = [0, 1, 2].map((c) => corners.map((p) => p[c]).sort((a, b) => a - b)[1]);
const dist = (r, g, b) => Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2]));
console.log(`   background ≈ rgb(${bg.join(",")})`);

console.log("2/6 finding the bunny's bounding box…");
let minX = W0, minY = H0, maxX = 0, maxY = 0;
for (let i = 0; i < files.length; i += Math.max(1, Math.floor(files.length / 24))) {
  const b = await sharp(files[i]).removeAlpha().raw().toBuffer();
  for (let y = 0; y < H0; y += 2) for (let x = 0; x < W0; x += 2) {
    const j = (y * W0 + x) * 3;
    if (dist(b[j], b[j + 1], b[j + 2]) > TOL * 1.5) {
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
}
const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.06);
const crop = {
  left: Math.max(0, minX - pad),
  top: Math.max(0, minY - pad),
  width: Math.min(W0, maxX + pad) - Math.max(0, minX - pad),
  height: Math.min(H0, maxY + pad) - Math.max(0, minY - pad),
};
console.log(`   crop ${crop.width}x${crop.height} at ${crop.left},${crop.top}`);

console.log("3/6 measuring motion…");
const SMALL = 96;
const small = [];
for (const f of files) {
  small.push(await sharp(f).extract(crop).resize(SMALL, null).greyscale().raw().toBuffer());
}
const mse = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } return s / a.length; };
const motion = small.map((s, i) => (i ? mse(s, small[i - 1]) : 0));
const smooth = motion.map((_, i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (motion[i + k] != null) { s += motion[i + k]; n++; } return s / n; });
const sorted = [...smooth].sort((a, b) => a - b);
// "still" = close to the quiet end of this clip's own motion range (robust to video noise)
const p35 = sorted[Math.floor(sorted.length * 0.35)];
const p90 = sorted[Math.floor(sorted.length * 0.9)];
const lowThr = p35 + 0.15 * (p90 - p35) + 1e-6;

// holds = runs of low motion at least ~0.3 s long (assuming ~24 fps)
const holds = [];
let start = -1;
for (let i = 0; i <= smooth.length; i++) {
  const low = i < smooth.length && smooth[i] <= lowThr;
  if (low && start < 0) start = i;
  if (!low && start >= 0) { if (i - start >= 7) holds.push([start, i - 1]); start = -1; }
}
console.log(`   motion p35=${p35.toFixed(3)} p90=${p90.toFixed(3)} thr=${lowThr.toFixed(3)} max=${sorted[sorted.length-1].toFixed(3)}`);
console.log(`   holds (video frames): ${holds.map(([a, b]) => `${a}-${b}`).join(", ") || "none found"}`);

let from = args.from != null ? Number(args.from) : null;
let to = args.to != null ? Number(args.to) : null;
if (from == null || to == null) {
  // first hold = starting pose; the turn we want runs from the end of the 2nd hold (look left)
  // to the start of the 3rd hold (look right). Fall back to the biggest motion segment.
  if (holds.length >= 3) { from = holds[1][1]; to = holds[2][0]; }
  else if (holds.length === 2) { from = holds[0][1]; to = holds[1][0]; }
  else { from = 0; to = files.length - 1; }
}
if (to <= from) [from, to] = [to, from];
console.log(`   head turn: video frames ${from} → ${to}${args.from ? " (forced)" : ""}`);

// sample N frames evenly along cumulative motion so the turn looks smooth
const cum = [0];
for (let i = from + 1; i <= to; i++) cum.push(cum[cum.length - 1] + Math.sqrt(motion[i]));
const total = cum[cum.length - 1] || 1;
let picks = [];
for (let k = 0; k < N; k++) {
  const target = (k / (N - 1)) * total;
  let j = cum.findIndex((c) => c >= target);
  if (j < 0) j = cum.length - 1;
  picks.push(from + j);
}
picks = picks.filter((v, i) => i === 0 || v !== picks[i - 1]);
if (args.reverse) picks.reverse();

// camera-facing frame = the pick closest to the very first frame of the clip (it starts facing camera)
let idleVideo = args.idle != null ? Number(args.idle) : null;
let idle = 0;
if (idleVideo != null) {
  idle = picks.reduce((best, v, i) => (Math.abs(v - idleVideo) < Math.abs(picks[best] - idleVideo) ? i : best), 0);
} else {
  let best = Infinity;
  picks.forEach((v, i) => { const d = mse(small[v], small[0]); if (d < best) { best = d; idle = i; } });
}
console.log(`   ${picks.length} tracking frames, idle index ${idle} (video frame ${picks[idle]})`);

console.log("4/6 looking for a blink…");
let blink = [];
if (args.blink === "none") blink = [];
else if (typeof args.blink === "string") blink = args.blink.split(",").map(Number);
else {
  // a blink = short spike of difference from the idle pose in the last 40% of the clip
  const ref = small[picks[idle]];
  const startB = Math.floor(files.length * 0.6);
  let bestScore = 0, bestI = -1;
  for (let i = startB + 3; i < files.length - 3; i++) {
    const here = mse(small[i], ref);
    const before = mse(small[i - 3], ref);
    const after = mse(small[i + 3], ref);
    // a blink is brief: the pose just before AND just after must already be back to idle
    if (Math.max(before, after) > here * 0.35) continue;
    const score = here - (before + after) / 2;
    if (score > bestScore) { bestScore = score; bestI = i; }
  }
  if (bestI > 0 && bestScore > lowThr * 2) blink = [bestI - 1, bestI];
}
console.log(`   blink video frames: ${blink.join(", ") || "none"}`);

console.log("5/6 cutting out the background…");
const all = [...picks, ...blink];
const FW = Math.min(Number(args.width || 480), Math.floor(MAX_W / all.length));
const FH = Math.round((crop.height / crop.width) * FW);

async function cutout(file) {
  const { data, info } = await sharp(file).extract(crop).resize(FW, FH).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (args["keep-bg"]) return data;
  const w = info.width, h = info.height;
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
  for (let y = 0; y < h; y++) { stack.push(y * w, y * w + w - 1); }
  while (stack.length) {
    const p = stack.pop();
    if (seen[p]) continue;
    const i = p * 4;
    const d = dist(data[i], data[i + 1], data[i + 2]);
    if (d > TOL) continue;
    seen[p] = 1;
    data[i + 3] = 0;
    const x = p % w, y = (p / w) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }
  // soften the edge: pixels touching the removed area fade by how close they are to the bg colour
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const p = y * w + x;
    if (seen[p]) continue;
    if (seen[p - 1] || seen[p + 1] || seen[p - w] || seen[p + w]) {
      const i = p * 4;
      const d = dist(data[i], data[i + 1], data[i + 2]);
      data[i + 3] = Math.min(255, Math.round((d / (TOL * 3)) * 255));
    }
  }
  return data;
}

const composites = [];
for (let k = 0; k < all.length; k++) {
  const buf = await cutout(files[all[k]]);
  composites.push({ input: await sharp(buf, { raw: { width: FW, height: FH, channels: 4 } }).png().toBuffer(), left: k * FW, top: 0 });
}

console.log("6/6 writing the sprite sheet…");
const sheet = await sharp({ create: { width: FW * all.length, height: FH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite(composites)
  .webp({ quality: 82, alphaQuality: 90, effort: 6 })
  .toBuffer();
writeFileSync(path.join(outDir, "sheet.webp"), sheet);
const v = createHash("md5").update(sheet).digest("hex").slice(0, 8);
const manifest = {
  src: `/hero/sheet.webp?v=${v}`,
  frameWidth: FW,
  frameHeight: FH,
  track: picks.length,
  idle,
  blink: blink.map((_, i) => picks.length + i),
  // with --keep-bg the frames are opaque: the site shows them in a card of this colour
  opaque: !!args["keep-bg"],
  bg: `rgb(${bg.join(",")})`,
};
writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));

rmSync(tmp, { recursive: true, force: true, maxRetries: 2 });
console.log(`\n✓ public/hero/sheet.webp  ${(sheet.length / 1024).toFixed(0)} KB  (${all.length} frames × ${FW}×${FH})`);
console.log("✓ public/hero/manifest.json", manifest);
console.log("\nRestart `npm run dev` (or rebuild) to see it. If she looks the wrong way, re-run with --reverse.");
