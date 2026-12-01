import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import DrillLibraryPage from "@/pages-legacy/DrillLibraryPage/DrillLibraryPage";

export const metadata = {
  title: "Mashqlar kutubxonasi — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <DrillLibraryPage />
    </MurabbiyShell>
  );
}
