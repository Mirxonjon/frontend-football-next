import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mashqlar kutubxonasi",
  description: "Futbol mashqlari: kitoblardan olingan 300 dan ortiq mashq, chizma va animatsiya bilan. Texnika, taktika, jismoniy, darvozabon.",
  alternates: { canonical: "/drills" },
  openGraph: { title: "Mashqlar kutubxonasi — Coach Hub", description: "Futbol mashqlari: kitoblardan olingan 300 dan ortiq mashq, chizma va animatsiya bilan. Texnika, taktika, jismoniy, darvozabon.", url: "/drills" },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
