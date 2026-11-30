import "server-only";
import files from "@/generated/assets.json";

const set = new Set<string>(files as string[]);

/** True when a file exists under /public (from the manifest built by scripts/asset-manifest.mjs). */
export function hasAsset(publicPath?: string | null): boolean {
  return !!publicPath && set.has(publicPath);
}

export function assetOrNull(publicPath?: string | null): string | null {
  return hasAsset(publicPath) ? publicPath! : null;
}
