import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Murabbiy",
  description: "Bugungi mashgʻulot, haftalik reja va murabbiylik maslahati — futbol murabbiylari uchun ish joyi.",
  alternates: { canonical: "/murabbiy" },
  openGraph: { title: "Murabbiy — Pro Football", description: "Bugungi mashgʻulot, haftalik reja va murabbiylik maslahati — futbol murabbiylari uchun ish joyi.", url: "/murabbiy", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
