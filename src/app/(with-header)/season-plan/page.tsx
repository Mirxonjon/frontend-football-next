import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import SeasonPlanPage from "@/pages-legacy/SeasonPlanPage/SeasonPlanPage";

export const metadata = {
  title: "Mavsum rejasi — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <SeasonPlanPage />
    </MurabbiyShell>
  );
}
