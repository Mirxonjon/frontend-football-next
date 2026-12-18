import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Taktik doska",
  description: "Taktik doska: mashqni chizing, animatsiya qiling va saqlang.",
  alternates: { canonical: "/tactic-board" },
  openGraph: { title: "Taktik doska — Coach Hub", description: "Taktik doska: mashqni chizing, animatsiya qiling va saqlang.", url: "/tactic-board" },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
