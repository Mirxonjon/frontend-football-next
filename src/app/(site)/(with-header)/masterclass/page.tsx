import { redirect } from "next/navigation";
import { MASTERCLASS_ENABLED } from "@/lib/features";
import MasterclassPage from "@/pages-legacy/MasterclassPage/MasterclassPage";

export const metadata = {
  title: "Masterclass",
  description: "Professional murabbiylardan masterklasslar.",
};

export default function Page() {
  if (!MASTERCLASS_ENABLED) redirect("/");
  return <MasterclassPage />;
}
