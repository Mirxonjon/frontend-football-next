import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteJsonLd";
import { BOOKS_ENABLED, MASTERCLASS_ENABLED, TRAINING_ENABLED } from "@/lib/features";

const API = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4021/v1/"
).replace(/\/+$/, "");

// Static, publicly indexable routes. Of the dynamic detail pages the
// drill library (/drills/[id]) and the books (/books/[id]) are listed.
const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  ...(TRAINING_ENABLED
    ? [{ path: "/training", changeFrequency: "weekly" as const, priority: 0.9 }]
    : []),
  ...(BOOKS_ENABLED
    ? [{ path: "/books", changeFrequency: "weekly" as const, priority: 0.8 }]
    : []),
  ...(MASTERCLASS_ENABLED
    ? [{ path: "/masterclass", changeFrequency: "weekly" as const, priority: 0.9 }]
    : []),
  { path: "/plans", changeFrequency: "monthly", priority: 0.7 },
  // Murabbiy module (Pro Football port)
  { path: "/murabbiy", changeFrequency: "weekly", priority: 0.8 },
  { path: "/drills", changeFrequency: "weekly", priority: 0.9 },
  { path: "/sessions", changeFrequency: "monthly", priority: 0.6 },
  { path: "/murabbiy/bilim", changeFrequency: "monthly", priority: 0.7 },
  { path: "/season-plan", changeFrequency: "monthly", priority: 0.6 },
  { path: "/teams", changeFrequency: "monthly", priority: 0.5 },
  { path: "/tactic-board", changeFrequency: "monthly", priority: 0.6 },
];

/** Every active drill or book. An API outage just leaves them out of this build. */
async function all(kind: "drills" | "books"): Promise<{ id: number; updatedAt: string }[]> {
  try {
    const res = await fetch(`${API}/${kind}?all=true`, { next: { revalidate: 86400 } });
    if (!res.ok) return [];
    const body = (await res.json()) as { data: { id: number; updatedAt: string }[] };
    return body.data;
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
  const drillPages = (await all("drills")).map((d) => ({
    url: `${SITE_URL}/drills/${d.id}`,
    lastModified: new Date(d.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  const bookPages = (BOOKS_ENABLED ? await all("books") : []).map((b) => ({
    url: `${SITE_URL}/books/${b.id}`,
    lastModified: new Date(b.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...pages, ...drillPages, ...bookPages];
}
