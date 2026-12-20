import BookReaderPage from "@/pages-legacy/BookReaderPage/BookReaderPage";

export const metadata = {
  title: "Kitob oʻqish",
  robots: { index: false, follow: false }, // owners only
};

export default function Page() {
  return <BookReaderPage />;
}
