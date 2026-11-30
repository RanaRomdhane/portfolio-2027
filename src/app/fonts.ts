import { Caveat, Fraunces, Plus_Jakarta_Sans } from "next/font/google";

export const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-fraunces", axes: ["SOFT", "opsz"], display: "swap" });
export const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
export const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", weight: ["500", "700"], display: "swap" });

export const fontVars = `${fraunces.variable} ${jakarta.variable} ${caveat.variable}`;
