import { redirect } from "next/navigation";
import { TRAINING_ENABLED } from "@/lib/features";
import LessonPage from "@/pages-legacy/LessonPage/LessonPage";

export const metadata = {
  title: "Dars — Pro Football",
  description: "Mashgʻulot darsi: video, matn, rasmlar va materiallar.",
};

export default function Page() {
  if (!TRAINING_ENABLED) redirect("/");
  return <LessonPage />;
}
