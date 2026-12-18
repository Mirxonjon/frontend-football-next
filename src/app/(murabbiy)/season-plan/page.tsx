import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Mavsum rejasi",
  description: "Mavsum dasturlari: haftalik mikrotsikllar va bloklar, yosh toifalari boʻyicha.",
  alternates: { canonical: "/season-plan" },
  openGraph: { title: "Mavsum rejasi — Pro Football", description: "Mavsum dasturlari: haftalik mikrotsikllar va bloklar, yosh toifalari boʻyicha.", url: "/season-plan", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
