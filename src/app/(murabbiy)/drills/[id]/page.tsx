import type { Metadata } from "next";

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
};

/** Public part of a drill (anonymous: a paid drill comes as its card with a short teaser). */
async function getDrill(id: string): Promise<DrillMeta | null> {
  if (!/^\d+$/.test(id)) return null;
  try {
    const res = await fetch(`${API}/drills/${id}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    return ((await res.json()) as { data: DrillMeta }).data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const d = await getDrill(id);
  if (!d) return { title: "Mashq topilmadi", robots: { index: false, follow: true } };
  const meta = [d.ageLabel, d.durationMin && `${d.durationMin} daq`]
    .filter(Boolean)
    .join(" · ");
  const description = [meta, d.descriptionUz].filter(Boolean).join(". ").slice(0, 160);
  const url = `/drills/${d.id}`;
  return {
    title: `${d.titleUz} — futbol mashqi`,
    description,
    alternates: { canonical: url },
    openGraph: { title: d.titleUz, description, url, type: "article" },
    twitter: { card: "summary_large_image", title: d.titleUz, description },
  };
}

// The Murabbiy app (root layout) opens this drill's card from the URL.
export default function Page() {
  return null;
}
