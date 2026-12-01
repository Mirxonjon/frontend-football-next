import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import AcademyPage from "@/pages-legacy/AcademyPage/AcademyPage";

export const metadata = {
  title: "Akademiya — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <AcademyPage />
    </MurabbiyShell>
  );
}
