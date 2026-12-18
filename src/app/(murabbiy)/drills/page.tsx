import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Mashqlar kutubxonasi",
  description: "Futbol mashqlari: kitoblardan olingan 300 dan ortiq mashq, chizma va animatsiya bilan. Texnika, taktika, jismoniy, darvozabon.",
  alternates: { canonical: "/drills" },
  openGraph: { title: "Mashqlar kutubxonasi — Pro Football", description: "Futbol mashqlari: kitoblardan olingan 300 dan ortiq mashq, chizma va animatsiya bilan. Texnika, taktika, jismoniy, darvozabon.", url: "/drills", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
