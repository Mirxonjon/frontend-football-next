"use client";

import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Empty, Select, Spin, message } from "antd";

import Container from "../../components/ui/Container/Container";
import LoadFailed from "../../components/ui/LoadFailed/LoadFailed";
import Search from "../../components/ui/Search/Search";
import ModernPagination from "../../components/ui/ModernPagination/ModernPagination";
import {
  fetchBookCategories,
  bookCategoriesActions,
  type BookCategory,
  type BookSort,
} from "../../store/bookCategories/bookCategoriesSlice";
import {
  booksActions,
  fetchBooks,
  fetchMyBooks,
  type Book,
  type BookSortBy,
  type BookSortOrder,
  type BooksPagination,
  type UserBook,
} from "../../store/books/booksSlice";
import { tokens } from "@/api/tokens";
import BookCard from "./BookCard";
import { useReadFree } from "./useReadFree";
import s from "./BooksPage.module.scss";

const SORT_TO_PARAMS: Record<BookSort, { sortBy: BookSortBy; sortOrder: BookSortOrder }> = {
  newest: { sortBy: "createdAt", sortOrder: "desc" },
  oldest: { sortBy: "createdAt", sortOrder: "asc" },
  priceAsc: { sortBy: "basePrice", sortOrder: "asc" },
  priceDesc: { sortBy: "basePrice", sortOrder: "desc" },
};

const BooksPage = () => {
  const dispatch = useDispatch<any>();
  const [messageApi, contextHolder] = message.useMessage();

  const categories = useSelector((state: any) => state.bookCategories.items as BookCategory[]);
  const search = useSelector((state: any) => state.bookCategories.search as string);
  const selectedCategoryId = useSelector(
    (state: any) => state.bookCategories.selectedCategoryId as number | null
  );
  const sort = useSelector((state: any) => state.bookCategories.sort as BookSort);
  const hasDiscountFilter = useSelector((state: any) => state.bookCategories.hasDiscount as boolean);
  const freeOnly = useSelector((state: any) => state.bookCategories.freeOnly as boolean);

  const books = useSelector((state: any) => state.books.items as Book[]);
  const booksLoading = useSelector((state: any) => state.books.loading as boolean);
  const booksError = useSelector((state: any) => state.books.error as string);
  const booksPagination = useSelector((state: any) => state.books.pagination as BooksPagination);
  const myBooks = useSelector((state: any) => state.books.myBooks as UserBook[]);

  const lang = useSelector((state: any) => state.lang.lang);
  const t = (uz: string, ru: string, en: string): string =>
    lang === "ru" ? ru : lang === "en" ? en : uz;

  const { readFree, opening } = useReadFree((text) => messageApi.error(text));

  // Price filters are noise while every book is free: they appear with the first paid book.
  const [hasPaid, setHasPaid] = useState(false);
  useEffect(() => {
    if (books.some((b) => b.basePrice > 0)) setHasPaid(true);
  }, [books]);

  useEffect(() => {
    dispatch(fetchBookCategories(undefined));
    if (tokens.access) dispatch(fetchMyBooks());
  }, [dispatch]);

  // the server is asked when the typing stops, not on every letter
  const [query, setQuery] = useState(search);
  useEffect(() => {
    const id = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  // Reset to page 1 when filters change
  useEffect(() => {
    dispatch(booksActions.resetPage());
  }, [dispatch, selectedCategoryId, query, sort, hasDiscountFilter, freeOnly]);

  const load = useCallback(() => {
    dispatch(
      fetchBooks({
        page: booksPagination.page,
        limit: booksPagination.limit,
        categoryId: selectedCategoryId ?? undefined,
        search: query || undefined,
        ...SORT_TO_PARAMS[sort],
        hasDiscount: hasDiscountFilter || undefined,
        isFree: freeOnly || undefined,
      })
    );
  }, [
    dispatch,
    selectedCategoryId,
    query,
    sort,
    hasDiscountFilter,
    freeOnly,
    booksPagination.page,
    booksPagination.limit,
  ]);
  // Until the list is asked for it is "loading", not "empty": Google took its title from the empty picture.
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    load();
    setAsked(true);
  }, [load]);

  useEffect(() => {
    if (booksError) messageApi.error(booksError);
  }, [booksError, messageApi]);

  const filtered = !!(search || selectedCategoryId || freeOnly || hasDiscountFilter);
  const chip = (on: boolean) => `${s.chip} ${on ? s.chipOn : ""}`;

  return (
    <Container>
      {contextHolder}
      <div className={s.wrapper}>
        <header className={s.pageHeader}>
          <div>
            <h1 className={s.pageTitle}>{t("Kutubxona", "Библиотека", "Library")}</h1>
            <p className={s.lead}>
              {t(
                "Murabbiylar uchun kitoblar. Tanlang va shu yerning oʻzida oʻqing.",
                "Книги для тренеров. Выбирайте и читайте прямо здесь.",
                "Books for coaches. Pick one and read it right here."
              )}
            </p>
          </div>
          <div className={s.searchBox}>
            <Search
              placeholder={t("Kitob qidirish", "Поиск книги", "Search books")}
              value={search}
              onChange={(e: any) => dispatch(bookCategoriesActions.setSearch(e.target.value))}
              allowClear
            />
          </div>
        </header>

        {categories.length > 0 && (
          <div className={s.chips}>
            {[null, ...categories].map((c) => {
              const id = c?.id ?? null;
              return (
                <button
                  key={id ?? "all"}
                  type="button"
                  aria-pressed={id === selectedCategoryId}
                  className={chip(id === selectedCategoryId)}
                  onClick={() => dispatch(bookCategoriesActions.setSelectedCategoryId(id))}
                >
                  {c ? (lang === "ru" ? c.titleRu : c.titleUz) : t("Barchasi", "Все", "All")}
                </button>
              );
            })}
          </div>
        )}

        {hasPaid && (
          <div className={s.chips}>
            <Select
              value={sort}
              className={s.sort}
              onChange={(v) => dispatch(bookCategoriesActions.setSort(v as BookSort))}
              options={[
                { value: "newest", label: t("Yangilari oldin", "Сначала новые", "Newest first") },
                { value: "oldest", label: t("Eskilari oldin", "Сначала старые", "Oldest first") },
                { value: "priceAsc", label: t("Arzondan qimmatga", "Сначала дешёвые", "Price: low to high") },
                { value: "priceDesc", label: t("Qimmatdan arzonga", "Сначала дорогие", "Price: high to low") },
              ]}
            />
            <button
              type="button"
              aria-pressed={hasDiscountFilter}
              className={chip(hasDiscountFilter)}
              onClick={() => dispatch(bookCategoriesActions.setHasDiscount(!hasDiscountFilter))}
            >
              {t("Chegirmali", "Со скидкой", "On sale")}
            </button>
            <button
              type="button"
              aria-pressed={freeOnly}
              className={chip(freeOnly)}
              onClick={() => dispatch(bookCategoriesActions.setFreeOnly(!freeOnly))}
            >
              {t("Bepul", "Бесплатные", "Free")}
            </button>
          </div>
        )}

        {(booksLoading || !asked) && books.length === 0 ? (
          <div className={s.loader}>
            <Spin size="large" />
          </div>
        ) : booksError && books.length === 0 ? (
          <LoadFailed text={booksError} onRetry={load} />
        ) : books.length === 0 ? (
          <Empty
            className={s.empty}
            description={
              filtered
                ? t("Bu so‘rov bo‘yicha hech narsa topilmadi", "По этому запросу ничего не найдено", "Nothing matches this search")
                : t("Kitoblar tez orada qo‘shiladi", "Книги скоро появятся", "Books are coming soon")
            }
          />
        ) : (
          <div className={s.grid}>
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                lang={lang}
                mine={myBooks.find((ub) => ub.bookId === book.id)}
                busy={opening}
                onReadFree={readFree}
              />
            ))}
          </div>
        )}

        {booksPagination.totalPages > 1 && (
          <div className={s.paginationWrap}>
            <ModernPagination
              page={booksPagination.page}
              pageSize={booksPagination.limit}
              total={booksPagination.total}
              onChange={(p) => dispatch(booksActions.setPage(p))}
              onPageSizeChange={(size) => dispatch(booksActions.setLimit(size))}
              pageSizeOptions={[8, 12, 24, 48]}
            />
          </div>
        )}
      </div>
    </Container>
  );
};

export default BooksPage;
