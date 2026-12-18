import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jamoa",
  description: "Jamoa va guruhlar: oʻyinchilar, davomat, testlar va rivojlanish.",
  alternates: { canonical: "/teams" },
  openGraph: { title: "Jamoa — Coach Hub", description: "Jamoa va guruhlar: oʻyinchilar, davomat, testlar va rivojlanish.", url: "/teams" },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
