import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import TeamsPage from "@/pages-legacy/TeamsPage/TeamsPage";

export const metadata = {
  title: "Jamoa va davomat — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <TeamsPage />
    </MurabbiyShell>
  );
}
