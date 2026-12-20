import BookSinglePage from "@/pages-legacy/BookSinglePage/BookSinglePage";
import { BOOKS_ENABLED } from "@/lib/features";

// Only owners need this page while the catalogue is off.
export const metadata = BOOKS_ENABLED ? {} : { robots: { index: false, follow: false } };

export default function Page() {
  return <BookSinglePage />;
}
