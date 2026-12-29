import { redirect } from "next/navigation";
import { MARKET_ENABLED, MARKET_URL } from "@/lib/features";
import SectionSoon from "@/components/ui/SectionSoon/SectionSoon";

export const metadata = {
  title: "Market",
  description: "Futbol murabbiylari uchun market.",
  robots: { index: false, follow: true },
};

export default function Page() {
  if (MARKET_ENABLED) redirect(MARKET_URL);
  return <SectionSoon section="market" />;
}
