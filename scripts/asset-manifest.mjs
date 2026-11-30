// Lists every file in /public so the app knows which images exist (placeholders are shown for the rest).
// Runs automatically before `dev` and `build`.
import { readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve("public");
const out = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else out.push("/" + path.relative(root, full).split(path.sep).join("/"));
  }
};
walk(root);
mkdirSync("src/generated", { recursive: true });
writeFileSync("src/generated/assets.json", JSON.stringify(out.sort(), null, 0));
console.log(`asset manifest: ${out.length} files`);

// Bake the hero sprite manifest into the app so the page never reads the filesystem at runtime.
import { existsSync, readFileSync } from "node:fs";
const heroPath = path.join(root, "hero", "manifest.json");
const hero = existsSync(heroPath) ? JSON.parse(readFileSync(heroPath, "utf8")) : null;
writeFileSync("src/generated/hero.json", JSON.stringify(hero));
console.log(`hero sprite: ${hero ? hero.src : "none yet (vector bunny fallback)"}`);

// cursor click points (written by cursor-prep); make sure the file exists
if (!existsSync("src/generated/cursor.json")) writeFileSync("src/generated/cursor.json", "{}");
