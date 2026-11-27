import type { MetadataRoute } from "next";
import { allPaths, resolve } from "@/lib/routes";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wakacjego.pl";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = allPaths()
    .map((p) => resolve(p))
    .filter((s) => s && s.indexable)
    .map((s) => ({ url: `${SITE}${s!.href}`, changeFrequency: "daily" as const, priority: s!.path.length === 1 ? 0.8 : 0.6 }));
  return [{ url: `${SITE}/`, changeFrequency: "daily", priority: 1 }, ...pages];
}
