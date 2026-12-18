import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Taktik doska",
  description: "Taktik doska: mashqni chizing, animatsiya qiling va saqlang.",
  alternates: { canonical: "/tactic-board" },
  openGraph: { title: "Taktik doska — Pro Football", description: "Taktik doska: mashqni chizing, animatsiya qiling va saqlang.", url: "/tactic-board", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
