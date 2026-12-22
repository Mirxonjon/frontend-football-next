import { useState } from "react";
import type { Book } from "../../store/books/booksSlice";
import s from "./BookStage.module.scss";

const isUrl = (u?: string | null): u is string => !!u && /^https?:\/\//.test(u);

// Parts of a football pitch: each book stands on its own one.
const ZONES = [
  <path key="z" d="M300 0V320M392 160a92 92 0 1 1-184 0a92 92 0 1 1 184 0" />,
  <path key="z" d="M600 40H430V280H600M600 100H520V220H600M430 118a54 54 0 0 0 0 84" />,
  <path key="z" d="M0 296H576V0M536 296a40 40 0 0 1 40-40M576 60H400V0" />,
  <path key="z" d="M24 0V320M24 70H150V250H24M150 118a54 54 0 0 1 0 84M430 0V320M430 78a82 82 0 0 0 0 164" />,
];

/** The green stage with the book on it; the cover opens a little under the pointer. */
const BookStage = ({
  book,
  lang,
}: {
  book: Book;
  lang: string;
}) => {
  const [broken, setBroken] = useState(false);
  const title = lang === "ru" ? book.titleRu : book.titleUz;
  const series = lang === "ru" ? book.seriesRu : book.seriesUz;
  return (
    <div className={s.stage}>
      <svg className={s.pitch} viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {ZONES[book.id % ZONES.length]}
      </svg>
      <div className={s.book}>
        <div className={s.face}>
          {isUrl(book.coverImageUrl) && !broken ? (
            <img src={book.coverImageUrl} alt="" loading="lazy" onError={() => setBroken(true)} />
          ) : (
            <span className={s.noCover}>{title}</span>
          )}
        </div>
      </div>
      <div className={s.text}>
        {series && <p className={s.series}>{series}</p>}
        <h2 className={s.title}>{title}</h2>
        {book.author && <p className={s.author}>{book.author}</p>}
      </div>
    </div>
  );
};

export default BookStage;
