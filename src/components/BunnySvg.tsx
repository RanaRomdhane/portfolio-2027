"use client";

import type { CSSProperties } from "react";

type Props = {
  /** Pupil offset in -1..1 (x, y). Lets the eyes follow the cursor. */
  look?: { x: number; y: number };
  /** Head tilt in degrees. */
  tilt?: number;
  blink?: boolean;
  talking?: boolean;
  /** Show only head + shoulders (for round avatars). */
  bust?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
};

/**
 * Hand-drawn vector Bun. Used as a stand-in until the Gemini/Flow renders are added,
 * and as the low-data fallback afterwards.
 */
export default function BunnySvg({ look = { x: 0, y: 0 }, tilt = 0, blink = false, talking = false, bust = false, className, style, title = "Bun the bunny" }: Props) {
  const px = look.x * 4;
  const py = look.y * 3;
  return (
    <svg
      viewBox={bust ? "20 10 160 160" : "0 0 200 230"}
      className={className}
      style={style}
      role="img"
      aria-label={title}
    >
      <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "100px 120px", transition: "transform 120ms linear" }}>
        {/* ears */}
        <g>
          <ellipse cx="72" cy="48" rx="17" ry="44" fill="#fff" stroke="#ead3df" strokeWidth="2" transform="rotate(-10 72 48)" />
          <ellipse cx="72" cy="52" rx="8" ry="32" fill="#f8c6d7" transform="rotate(-10 72 52)" />
          <g style={{ transformOrigin: "128px 90px", animation: "wiggle 3.2s ease-in-out infinite" }}>
            <ellipse cx="128" cy="48" rx="17" ry="44" fill="#fff" stroke="#ead3df" strokeWidth="2" transform="rotate(12 128 48)" />
            <ellipse cx="128" cy="52" rx="8" ry="32" fill="#f8c6d7" transform="rotate(12 128 52)" />
          </g>
        </g>
        {/* body / hoodie */}
        {!bust && (
          <g>
            <path d="M48 222 C48 168 70 150 100 150 C130 150 152 168 152 222 Z" fill="#f8c6d7" stroke="#eab0c5" strokeWidth="2" />
            <path d="M78 156 Q100 176 122 156" fill="none" stroke="#eab0c5" strokeWidth="3" strokeLinecap="round" />
            <path d="M93 196 c-6 -7 4 -14 7 -6 c3 -8 13 -1 7 6 l-7 7 z" fill="#e8668f" />
          </g>
        )}
        {bust && <path d="M40 178 C40 150 66 140 100 140 C134 140 160 150 160 178 Z" fill="#f8c6d7" />}
        {/* head */}
        <ellipse cx="100" cy="112" rx="52" ry="46" fill="#fff" stroke="#ead3df" strokeWidth="2" />
        {/* cheeks */}
        <ellipse cx="68" cy="126" rx="10" ry="6" fill="#f8c6d7" opacity="0.8" />
        <ellipse cx="132" cy="126" rx="10" ry="6" fill="#f8c6d7" opacity="0.8" />
        {/* eyes */}
        {blink ? (
          <g stroke="#3b2340" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M74 110 q8 6 16 0" />
            <path d="M110 110 q8 6 16 0" />
          </g>
        ) : (
          <g>
            <ellipse cx={82 + px} cy={108 + py} rx="8" ry="9.5" fill="#3b2340" />
            <ellipse cx={118 + px} cy={108 + py} rx="8" ry="9.5" fill="#3b2340" />
            <circle cx={85 + px} cy={104 + py} r="2.8" fill="#fff" />
            <circle cx={121 + px} cy={104 + py} r="2.8" fill="#fff" />
          </g>
        )}
        {/* glasses */}
        <g fill="none" stroke="#d99a8c" strokeWidth="2.4">
          <circle cx="82" cy="108" r="15" />
          <circle cx="118" cy="108" r="15" />
          <path d="M97 106 q3 -3 6 0" />
        </g>
        {/* nose + mouth */}
        <path d="M96 124 h8 l-4 5 z" fill="#e8668f" />
        {talking ? (
          <ellipse cx="100" cy="136" rx="5" ry="4" fill="#c94672" style={{ animation: "talk 260ms ease-in-out infinite alternate" }} />
        ) : (
          <path d="M92 132 q4 5 8 0 q4 5 8 0" fill="none" stroke="#3b2340" strokeWidth="2" strokeLinecap="round" />
        )}
      </g>
      <style>{`@keyframes talk{from{transform:scaleY(.4)}to{transform:scaleY(1.1)}} ellipse[rx="5"]{transform-box:fill-box;transform-origin:center}`}</style>
    </svg>
  );
}
