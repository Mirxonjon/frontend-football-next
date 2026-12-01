import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import TacticBoardPage from "@/pages-legacy/TacticBoardPage/TacticBoardPage";

export const metadata = {
  title: "Taktik doska — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <TacticBoardPage />
    </MurabbiyShell>
  );
}
