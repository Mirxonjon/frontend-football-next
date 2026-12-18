import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil",
  description: "Murabbiy profili, oʻz mashqlari, sevimlilar va hisob.",
  alternates: { canonical: "/murabbiy/profil" },
  robots: { index: false, follow: true },
  openGraph: { title: "Profil — Coach Hub", description: "Murabbiy profili, oʻz mashqlari, sevimlilar va hisob.", url: "/murabbiy/profil" },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
