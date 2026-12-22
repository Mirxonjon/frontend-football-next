import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BookSinglePage from "@/pages-legacy/BookSinglePage/BookSinglePage";
import { BOOKS_ENABLED } from "@/lib/features";
import { PF_OG_IMAGES, SITE_URL, ldJson } from "@/lib/siteJsonLd";

const API = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4021/v1/"
).replace(/\/+$/, "");

type BookMeta = {
  id: number;
  titleUz: string;
  titleRu: string;
  descriptionUz: string;
  coverImageUrl: string | null;
  author: string | null;
  totalPages: number | null;
  fileLang: string | null;
  altFileLang: string | null;
  basePrice: number;
  isActive: boolean;
};

/** "missing" = no such book → 404; null = API unreachable, the page still renders. */
async function getBook(id: string): Promise<BookMeta | "missing" | null> {
  if (!/^\d+$/.test(id)) return "missing";
  try {
    const res = await fetch(`${API}/books/${id}`, { next: { revalidate: 3600 } });
    if (res.status === 404) return "missing";
    if (!res.ok) return null;
    return ((await res.json()) as { data: BookMeta }).data ?? null;
  } catch {
    return null;
  }
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const b = await getBook(id);
  if (b === "missing") return { title: "Kitob topilmadi", robots: { index: false, follow: true } };
  const url = `/books/${id}`;
  if (!b) return { title: "Kitob", alternates: { canonical: url } };
  const description = b.descriptionUz.replace(/\s+/g, " ").slice(0, 160);
  return {
    title: `${b.titleUz} — futbol kitobi`,
    description,
    alternates: { canonical: url },
    // Archived books stay open for their owners only.
    ...(BOOKS_ENABLED && b.isActive ? {} : { robots: { index: false, follow: false } }),
    openGraph: {
      title: b.titleUz,
      description,
      url,
      type: "article",
      images: b.coverImageUrl ? [{ url: b.coverImageUrl }] : PF_OG_IMAGES,
    },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const b = await getBook(id);
  if (b === "missing") notFound();
  const ld = b && {
    "@context": "https://schema.org",
    "@type": "Book",
    name: b.titleUz,
    alternateName: b.titleRu,
    description: b.descriptionUz,
    url: `${SITE_URL}/books/${b.id}`,
    isAccessibleForFree: b.basePrice <= 0,
    ...(b.author ? { author: b.author } : {}),
    ...(b.totalPages ? { numberOfPages: b.totalPages } : {}),
    ...(b.fileLang ? { inLanguage: b.altFileLang ? [b.fileLang, b.altFileLang] : b.fileLang } : {}),
    ...(b.coverImageUrl ? { image: b.coverImageUrl } : {}),
  };
  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />}
      <BookSinglePage />
    </>
  );
}
