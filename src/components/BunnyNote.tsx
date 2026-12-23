import { withBase } from "@/lib/paths";

/** Empty-state card: the sleeping-bunny sticker next to a short line. */
export default function BunnyNote({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`card flex items-center gap-5 p-5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase("/stickers/bunny-sleep.webp")} alt="" width={88} height={88} className="h-[88px] w-[88px] shrink-0 object-contain" />
      <p className="text-muted">{text}</p>
    </div>
  );
}
