import { redirect } from "next/navigation";
import { MASTERCLASS_ENABLED } from "@/lib/features";
import MasterclassSinglePage from "@/pages-legacy/MasterclassSinglePage/MasterclassSinglePage";

export default function Page() {
  if (!MASTERCLASS_ENABLED) redirect("/masterclass");
  return <MasterclassSinglePage />;
}
