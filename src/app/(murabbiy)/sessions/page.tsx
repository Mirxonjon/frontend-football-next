import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mashgʻulotlar",
  description: "Mashgʻulot rejalari: badan qizdirish, asosiy va yakuniy qism, tayyor rejalar, chop etish va PDF.",
  alternates: { canonical: "/sessions" },
  openGraph: { title: "Mashgʻulotlar — Coach Hub", description: "Mashgʻulot rejalari: badan qizdirish, asosiy va yakuniy qism, tayyor rejalar, chop etish va PDF.", url: "/sessions" },
};

// The Murabbiy app (root layout) renders this tab from the URL.
export default function Page() {
  return null;
}
