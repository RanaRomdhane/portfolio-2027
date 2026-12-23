import Image from "next/image";
import { assetOrNull } from "@/lib/assets";

/**
 * An image from /public, or a striped placeholder that says which picture belongs here
 * (see ASSETS_GUIDE.md). Drop the file in and rebuild: no code change needed.
 */
export default function Shot({
  src,
  alt,
  hint,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  fit = "cover",
}: {
  src?: string;
  alt: string;
  hint?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
}) {
  const img = assetOrNull(src);
  if (img) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={img} alt={alt} fill sizes={sizes} priority={priority} className={fit === "cover" ? "object-cover" : "object-contain"} />
      </div>
    );
  }
  return (
    <div className={`placeholder ${className}`} role="img" aria-label={alt}>
      <span>
        {hint || alt}
        {src && <span className="mt-1 block font-mono text-[11px] opacity-70">{src}</span>}
      </span>
    </div>
  );
}
