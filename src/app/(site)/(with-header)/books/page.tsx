import { redirect } from "next/navigation";
import { BOOKS_ENABLED } from "@/lib/features";
import BooksPage from "@/pages-legacy/BooksPage/BooksPage";

export const metadata = {
  title: "Kitoblar",
  description: "Futbol murabbiylari uchun kitoblar toʻplami.",
};

export default function Page() {
  if (!BOOKS_ENABLED) redirect("/");
  return <BooksPage />;
}
