import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Bilim",
  description: "Murabbiylik bilimlari: yosh bosqichlari, tamoyillar va kitoblardan qisqa gʻoyalar.",
  alternates: { canonical: "/murabbiy/bilim" },
  openGraph: { title: "Bilim — Pro Football", description: "Murabbiylik bilimlari: yosh bosqichlari, tamoyillar va kitoblardan qisqa gʻoyalar.", url: "/murabbiy/bilim", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
