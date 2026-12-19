import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Akademiya",
  description: "Akademiya: obunani murabbiylaringiz bilan ulashing.",
  alternates: { canonical: "/academy" },
  robots: { index: false, follow: true },
  openGraph: { title: "Akademiya — Pro Football", description: "Akademiya: obunani murabbiylaringiz bilan ulashing.", url: "/academy", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
