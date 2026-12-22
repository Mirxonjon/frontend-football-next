import { redirect } from "next/navigation";
import { BOOKS_ENABLED } from "@/lib/features";
import BooksPage from "@/pages-legacy/BooksPage/BooksPage";

export const metadata = {
  title: "Futbol murabbiylari uchun kitoblar",
  description: "Futbol murabbiylari uchun kitoblar va qoʻllanmalar: tanlang va saytning oʻzida oʻqing.",
  alternates: { canonical: "/books" },
};

export default function Page() {
  if (!BOOKS_ENABLED) redirect("/");
  return <BooksPage />;
}
