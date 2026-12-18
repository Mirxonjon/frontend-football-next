import type { Metadata } from "next";
import { PF_OG_IMAGES } from "@/lib/siteJsonLd";

export const metadata: Metadata = {
  title: "Mashgʻulotlar",
  description: "Mashgʻulot rejalari: badan qizdirish, asosiy va yakuniy qism, tayyor rejalar, chop etish va PDF.",
  alternates: { canonical: "/sessions" },
  openGraph: { title: "Mashgʻulotlar — Pro Football", description: "Mashgʻulot rejalari: badan qizdirish, asosiy va yakuniy qism, tayyor rejalar, chop etish va PDF.", url: "/sessions", images: PF_OG_IMAGES },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
