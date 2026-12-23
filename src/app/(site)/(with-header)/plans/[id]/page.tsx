import PlanSinglePage from "@/pages-legacy/PlanSinglePage/PlanSinglePage";

export const metadata = {
  title: "Tarif",
  // Google showed a single plan instead of the home page; /plans lists them all.
  robots: { index: false, follow: true },
};

export default function Page() {
  return <PlanSinglePage />;
}
