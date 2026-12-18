import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bilim",
  description: "Murabbiylik bilimlari: yosh bosqichlari, tamoyillar va kitoblardan qisqa gʻoyalar.",
  alternates: { canonical: "/murabbiy/bilim" },
  openGraph: { title: "Bilim — Coach Hub", description: "Murabbiylik bilimlari: yosh bosqichlari, tamoyillar va kitoblardan qisqa gʻoyalar.", url: "/murabbiy/bilim" },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
