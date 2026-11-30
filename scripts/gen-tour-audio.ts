/**
 * Pre-renders Bun's tour lines in Rana's cloned voice (Fish Audio), so the tour plays instantly
 * and costs nothing at runtime.
 *
 *   npm run gen:tour            # only missing files
 *   npm run gen:tour -- --force # regenerate everything (after editing src/content/tour.ts)
 *
 * Reads FISH_API_KEY / FISH_VOICE_ID / FISH_MODEL from .env.local.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { tour } from "../src/content/tour";

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

async function main() {
  loadEnv();
  const key = process.env.FISH_API_KEY;
  const voice = process.env.FISH_VOICE_ID;
  const model = process.env.FISH_MODEL || "s2.1-pro-free";
  if (!key || !voice) {
    console.error("Missing FISH_API_KEY or FISH_VOICE_ID in .env.local");
    process.exit(1);
  }
  const force = process.argv.includes("--force");

  for (const locale of ["en", "fr"] as const) {
    const dir = path.resolve("public/audio/tour", locale);
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < tour.length; i++) {
      const file = path.join(dir, `${String(i + 1).padStart(2, "0")}.mp3`);
      if (existsSync(file) && !force) {
        console.log(`skip ${locale}/${path.basename(file)}`);
        continue;
      }
      const text = tour[i].text[locale];
      const res = await fetch("https://api.fish.audio/v1/tts", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", model },
        body: JSON.stringify({ text, reference_id: voice, format: "mp3", latency: "normal" }),
      });
      if (!res.ok) {
        console.error(`✗ ${locale} #${i + 1}: ${res.status} ${await res.text()}`);
        continue;
      }
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      console.log(`✓ ${locale}/${path.basename(file)}`);
    }
  }
  console.log("\nDone. Restart `npm run dev` so the site picks up the new files.");
}

main();
