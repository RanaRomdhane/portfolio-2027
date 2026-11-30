#!/usr/bin/env node
/**
 * Makes everything in /public light enough for the web, keeping the same file names:
 *  - .webp files that are really JPEG/PNG inside → re-encoded as true WebP
 *  - images wider than they need to be → resized (max 1600px, logos 512px, stickers 512px)
 *  - .png logos that are really JPEG → re-encoded as PNG
 *  - PNG/JPG screenshots in /projects → converted to .webp with the same name
 *  - guide videos (.mp4) over 1.2 MB → re-encoded at 480px, no audio
 *
 *   npm run optimize
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import sharp from "sharp";

const root = path.resolve("public");
const files = [];
const walk = (d) => readdirSync(d).forEach((n) => (statSync(path.join(d, n)).isDirectory() ? walk(path.join(d, n)) : files.push(path.join(d, n))));
walk(root);

const maxWidth = (rel) => (rel.startsWith("logos/") || rel.startsWith("stickers/") || rel.startsWith("emotions/") || rel.startsWith("icons/") ? 512 : 1600);
let saved = 0;

for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  const ext = path.extname(file).toLowerCase();
  const before = statSync(file).size;

  // project screenshots dropped in as PNG/JPG → converted to a .webp next to them (the original is removed)
  if ([".png", ".jpg", ".jpeg"].includes(ext) && rel.startsWith("projects/")) {
    const target = file.slice(0, -ext.length) + ".webp";
    const out = await sharp(readFileSync(file)).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toBuffer();
    writeFileSync(target, out);
    unlinkSync(file);
    saved += before - out.length;
    console.log(`✓ ${rel} → ${path.basename(target)}  ${(before / 1024).toFixed(0)} → ${(out.length / 1024).toFixed(0)} KB`);
    continue;
  }

  if ([".webp", ".png", ".jpg", ".jpeg"].includes(ext) && !rel.startsWith("hero/sheet")) {
    const input = readFileSync(file);
    const meta = await sharp(input).metadata();
    const mw = maxWidth(rel);
    const needsResize = (meta.width || 0) > mw;
    const wrongFormat = (ext === ".webp" && meta.format !== "webp") || (ext === ".png" && meta.format !== "png");
    if (!needsResize && !wrongFormat && before < 300_000) continue;
    let img = sharp(input).rotate();
    if (needsResize) img = img.resize({ width: mw, withoutEnlargement: true });
    const out =
      ext === ".webp"
        ? await img.webp({ quality: 82, alphaQuality: 90, effort: 5 }).toBuffer()
        : ext === ".png"
          ? await img.png({ compressionLevel: 9, palette: rel.startsWith("logos/") }).toBuffer()
          : await img.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    // never make a file bigger; a JPEG-in-.png that only grows as real PNG is left alone (browsers read it fine)
    if (out.length < before || (wrongFormat && ext === ".webp")) {
      writeFileSync(file, out);
      saved += before - out.length;
      console.log(`✓ ${rel}  ${(before / 1024).toFixed(0)} → ${(out.length / 1024).toFixed(0)} KB${wrongFormat ? " (format fixed)" : ""}`);
    }
  }

  if (ext === ".mp4" && rel.startsWith("guide/") && rel !== "guide/bunny.mp4" && before > 1_200_000) {
    const tmp = file + ".tmp.mp4";
    execFileSync(ffmpegPath, ["-loglevel", "error", "-y", "-i", file, "-vf", "scale=480:-2", "-an", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-movflags", "+faststart", "-pix_fmt", "yuv420p", tmp]);
    const after = statSync(tmp).size;
    renameSync(tmp, file);
    saved += before - after;
    console.log(`✓ ${rel}  ${(before / 1024).toFixed(0)} → ${(after / 1024).toFixed(0)} KB`);
  }
}
console.log(`\nSaved ${(saved / 1024 / 1024).toFixed(1)} MB.`);
