import { redirect } from "next/navigation";

// The old workspace is now the Murabbiy module's start page.
export default function Page() {
  redirect("/murabbiy");
}
