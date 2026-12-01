import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import MurabbiyProfilPage from "@/pages-legacy/MurabbiyProfilPage/MurabbiyProfilPage";

export const metadata = {
  title: "Mening profilim — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <MurabbiyProfilPage />
    </MurabbiyShell>
  );
}
