import type { Metadata } from "next";
import HomePageV2 from "@/pages-legacy/HomePageV2/HomePageV2";
import "@/pages-legacy/HomePageV2/HomePageV2.global.scss";

// Title and description come from the layout.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return <HomePageV2 />;
}
