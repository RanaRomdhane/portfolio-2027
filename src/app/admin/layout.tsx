import type { Metadata } from "next";
import "../globals.css";
import { fontVars } from "../fonts";

export const metadata: Metadata = { title: "Admin · Rana's blog", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
