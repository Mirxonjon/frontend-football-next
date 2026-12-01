import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import MurabbiyHomePage from "@/pages-legacy/MurabbiyHomePage/MurabbiyHomePage";

export const metadata = {
  title: "Murabbiy — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <MurabbiyHomePage />
    </MurabbiyShell>
  );
}
