import { redirect } from "next/navigation";
import { COURSES_ENABLED, COURSES_URL } from "@/lib/features";
import SectionSoon from "@/components/ui/SectionSoon/SectionSoon";

export const metadata = {
  title: "Kurslar",
  description: "Futbol murabbiylari uchun kurslar.",
  robots: { index: false, follow: true },
};

export default function Page() {
  if (COURSES_ENABLED) redirect(COURSES_URL);
  return <SectionSoon section="courses" />;
}
