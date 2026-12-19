import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Profil",
  description: "Murabbiy profili, oʻz mashqlari, sevimlilar va hisob.",
  alternates: { canonical: "/murabbiy/profil" },
  robots: { index: false, follow: true },
  openGraph: { title: "Profil — Pro Football", description: "Murabbiy profili, oʻz mashqlari, sevimlilar va hisob.", url: "/murabbiy/profil", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
