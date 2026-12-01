import MurabbiyShell from "@/components/ui/MurabbiyShell/MurabbiyShell";
import BilimPage from "@/pages-legacy/BilimPage/BilimPage";

export const metadata = {
  title: "Bilim — Coach Hub",
};

export default function Page() {
  return (
    <MurabbiyShell>
      <BilimPage />
    </MurabbiyShell>
  );
}
