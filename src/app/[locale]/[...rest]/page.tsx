import { notFound } from "next/navigation";

/** Any unknown path under /en or /fr shows the friendly 404 inside the site layout. */
export default function CatchAll() {
  notFound();
}
