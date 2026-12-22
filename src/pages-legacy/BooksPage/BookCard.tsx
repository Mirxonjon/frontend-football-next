import { Link } from "@/lib/router-compat";
import { computeDisplayPrice, formatPrice, hasDiscount, type Book, type UserBook } from "../../store/books/booksSlice";
import BookStage from "./BookStage";
import { editionsOf, insideItems } from "./bookFacts";
import s from "./BookCard.module.scss";

type Props = {
  book: Book;
  lang: string;
  /** the coach's own copy, if the book is on their shelf */
  mine?: UserBook;
  busy: boolean;
  onReadFree: (id: number, query: string) => void;
};

const BookCard = ({ book, lang, mine, busy, onReadFree }: Props) => {
  const t = (uz: string, ru: string, en: string) => (lang === "ru" ? ru : lang === "en" ? en : uz);
  const price = computeDisplayPrice(book);
  const editions = editionsOf(book, lang, mine);
  const facts = editions.map((e) => e.facts).filter(Boolean).join("; ");
  const inside = insideItems(book, lang);
  return (
    <article className={s.card}>
      <Link to={`/books/${book.id}`} className={s.stageLink}>
        <BookStage book={book} lang={lang} />
      </Link>
      <div className={s.body}>
        <p className={s.desc}>{lang === "ru" ? book.descriptionRu : book.descriptionUz}</p>
        {(facts || price <= 0) && (
          <p className={s.facts}>
            {price <= 0 && <b>{t("Bepul", "Бесплатно", "Free")}</b>}
            {facts}
          </p>
        )}
        {editions
          .filter((e) => e.lastPage > 0)
          .map((e) => (
            <div key={e.query}>
              {!!e.pages && (
                <div className={s.progress} aria-hidden="true">
                  <i style={{ width: `${Math.min(100, (e.lastPage / e.pages) * 100)}%` }} />
                </div>
              )}
              <p className={s.facts}>{e.stopped}</p>
            </div>
          ))}
        {inside.length > 0 && (
          <details className={s.inside}>
            <summary>{t("Ichida nima bor", "Что внутри книги", "What is inside")}</summary>
            <ul>
              {inside.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </details>
        )}
        {mine || price <= 0 ? (
          <div className={s.actions}>
            {editions.map((e) =>
              mine ? (
                <Link key={e.query} to={`/me/books/${book.id}/read${e.query}`} className={s.btn}>
                  {!e.query && e.lastPage > 0 ? t("Davom ettirish", "Продолжить", "Continue") : e.read}
                </Link>
              ) : (
                <button
                  key={e.query}
                  type="button"
                  className={s.btn}
                  disabled={busy}
                  onClick={() => onReadFree(book.id, e.query)}
                >
                  {e.query ? e.read : t("Bepul oʻqish", "Читать бесплатно", "Read for free")}
                </button>
              )
            )}
          </div>
        ) : (
          <Link to={`/books/${book.id}`} className={s.btn}>
            {t("Sotib olish", "Купить", "Buy")}, {formatPrice(price, lang)}
            {hasDiscount(book) && <s>{formatPrice(book.basePrice, lang)}</s>}
          </Link>
        )}
      </div>
    </article>
  );
};

export default BookCard;
