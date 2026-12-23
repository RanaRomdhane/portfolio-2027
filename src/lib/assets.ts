import "server-only";
import files from "@/generated/assets.json";
import { withBase } from "@/lib/paths";

const set = new Set<string>(files as string[]);

/** True when a file exists under /public (from the manifest built by scripts/asset-manifest.mjs). */
export function hasAsset(publicPath?: string | null): boolean {
  return !!publicPath && set.has(publicPath);
}

/** Public URL of an existing /public file, with the deployment base path applied, or null. */
export function assetOrNull(publicPath?: string | null): string | null {
  return hasAsset(publicPath) ? withBase(publicPath!) : null;
}
