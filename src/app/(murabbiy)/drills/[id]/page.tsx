import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PF_OG_IMAGES, SITE_URL, ldJson } from "@/lib/siteJsonLd";

const API = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4021/v1/"
).replace(/\/+$/, "");

type DrillMeta = {
  id: number;
  titleUz: string;
  titleRu: string | null;
  descriptionUz: string | null;
  ageLabel: string | null;
  durationMin: number | null;
  isFree: boolean;
  thumbnailUrl: string | null;
  updatedAt: string;
};

/**
 * Public part of a drill (anonymous: a paid drill comes as its card with a short teaser).
 * "missing" = the API says there is no such active drill → 404; null = API unreachable,
 * so the page still renders (an outage must not turn every drill into a 404 for crawlers).
 */
async function getDrill(id: string): Promise<DrillMeta | "missing" | null> {
  if (!/^\d+$/.test(id)) return "missing";
  try {
    const res = await fetch(`${API}/drills/${id}`, { next: { revalidate: 3600 } });
    if (res.status === 404) return "missing";
    if (!res.ok) return null;
    return ((await res.json()) as { data: DrillMeta }).data ?? null;
  } catch {
    return null;
  }
}

const describe = (d: DrillMeta) =>
  [[d.ageLabel, d.durationMin && `${d.durationMin} daq`].filter(Boolean).join(" · "), d.descriptionUz]
    .filter(Boolean)
    .join(". ")
    .slice(0, 160);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const d = await getDrill(id);
  if (d === "missing") return { title: "Mashq topilmadi", robots: { index: false, follow: true } };
  if (!d) return { title: "Mashq", alternates: { canonical: `/drills/${id}` } };
  const description = describe(d);
  const url = `/drills/${d.id}`;
  const images = d.thumbnailUrl ? [{ url: d.thumbnailUrl }] : PF_OG_IMAGES;
  return {
    title: `${d.titleUz} — futbol mashqi`,
    description,
    alternates: { canonical: url },
    openGraph: { title: d.titleUz, description, url, type: "article", images },
    twitter: { card: "summary_large_image", title: d.titleUz, description },
  };
}

// The Murabbiy app (root layout) opens this drill's card from the URL; this page adds the 404
// status and the structured data.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getDrill(id);
  if (d === "missing") notFound();
  if (!d) return null;
  const url = `${SITE_URL}/drills/${d.id}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        "@id": `${url}#drill`,
        name: d.titleUz,
        ...(d.titleRu ? { alternateName: d.titleRu } : {}),
        description: describe(d),
        url,
        inLanguage: ["uz", "ru"],
        learningResourceType: "Futbol mashqi",
        ...(d.ageLabel ? { educationalLevel: d.ageLabel } : {}),
        ...(d.durationMin ? { timeRequired: `PT${d.durationMin}M` } : {}),
        isAccessibleForFree: d.isFree,
        image: d.thumbnailUrl || `${SITE_URL}/pf-og.png`,
        dateModified: d.updatedAt,
        provider: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Pro Football", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Mashqlar", item: `${SITE_URL}/drills` },
          { "@type": "ListItem", position: 3, name: d.titleUz, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />;
}
