import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Akademiya",
  description: "Akademiya: obunani murabbiylaringiz bilan ulashing.",
  alternates: { canonical: "/academy" },
  robots: { index: false, follow: true },
  openGraph: { title: "Akademiya — Coach Hub", description: "Akademiya: obunani murabbiylaringiz bilan ulashing.", url: "/academy" },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
