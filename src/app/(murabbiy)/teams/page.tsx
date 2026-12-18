import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Jamoa",
  description: "Jamoa va guruhlar: oʻyinchilar, davomat, testlar va rivojlanish.",
  alternates: { canonical: "/teams" },
  openGraph: { title: "Jamoa — Pro Football", description: "Jamoa va guruhlar: oʻyinchilar, davomat, testlar va rivojlanish.", url: "/teams", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
