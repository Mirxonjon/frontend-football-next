import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import SessionsPage from "@/pages-legacy/SessionsPage/SessionsPage";

export const metadata = {
  title: "Mashg'ulot tuzuvchi — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <SessionsPage />
    </MurabbiyShell>
  );
}
