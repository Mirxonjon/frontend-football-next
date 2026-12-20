import { redirect } from "next/navigation";
import { TRAINING_ENABLED } from "@/lib/features";
import TrainingPage from "@/pages-legacy/TrainingPage/TrainingPage";

export const metadata = {
  title: "Mashgʻulotlar",
  description: "Jamoaviy futbol mashgʻulotlari va taktika.",
};

export default function Page() {
  if (!TRAINING_ENABLED) redirect("/");
  return <TrainingPage />;
}
