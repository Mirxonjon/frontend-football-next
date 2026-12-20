import { redirect } from "next/navigation";
import { TRAINING_ENABLED } from "@/lib/features";
import TraningVideoPage from "@/pages-legacy/TraningVideoPage/TraningVideoPage";

export default function Page() {
  if (!TRAINING_ENABLED) redirect("/");
  return <TraningVideoPage />;
}
