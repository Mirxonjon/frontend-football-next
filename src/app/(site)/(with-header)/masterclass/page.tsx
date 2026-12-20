import { MASTERCLASS_ENABLED } from "@/lib/features";
import MasterclassPage from "@/pages-legacy/MasterclassPage/MasterclassPage";
import SectionSoon from "@/components/ui/SectionSoon/SectionSoon";

export const metadata = {
  title: "Masterclass",
  description: "Professional murabbiylardan masterklasslar.",
  ...(MASTERCLASS_ENABLED ? {} : { robots: { index: false, follow: true } }),
};

export default function Page() {
  return MASTERCLASS_ENABLED ? <MasterclassPage /> : <SectionSoon section="masterclass" />;
}
