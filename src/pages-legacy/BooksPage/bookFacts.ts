import type { Book, UserBook } from "../../store/books/booksSlice";

const FILE_LANG = {
  uz: ["oʻzbekcha", "на узбекском", "in Uzbek"],
  ru: ["ruscha", "на русском", "in Russian"],
  en: ["inglizcha", "на английском", "in English"],
} as const;
const at = (lang: string) => (lang === "ru" ? 1 : lang === "en" ? 2 : 0);

export type Edition = {
  /** what the reader page asks for; "" = the only edition */
  query: string;
  /** "172 bet, oʻzbekcha"; empty when the admin filled in neither */
  facts: string;
  /** "Oʻzbekcha oʻqish", or just "Oʻqish" for a book in one language */
  read: string;
  pages: number | null;
  /** the page the coach stopped at; 0 = not started */
  lastPage: number;
  /** "58-betda toʻxtagansiz", with the language when there are two */
  stopped: string;
};

/** One or two language editions of a book, the one in the site's language first. */
export const editionsOf = (b: Book, lang: string, mine?: UserBook): Edition[] => {
  const i = at(lang);
  const two = !!b.altFileLang && !!b.fileLang;
  const make = (fileLang: Book["fileLang"], pages: number | null | undefined, lastPage = 0) => {
    const name = fileLang ? FILE_LANG[fileLang][i] : "";
    const Name = name.charAt(0).toUpperCase() + name.slice(1);
    const stopped = [
      `${lastPage}-betda toʻxtagansiz`,
      `${two ? "вы" : "Вы"} остановились на стр. ${lastPage}`,
      `${two ? "you" : "You"} stopped at page ${lastPage}`,
    ][i];
    return {
      fileLang,
      query: two ? `?lang=${fileLang}` : "",
      facts: [pages ? `${pages} ${["bet", "стр.", "pages"][i]}` : "", name].filter(Boolean).join(", "),
      read: two
        ? [`${Name} oʻqish`, `Читать ${name}`, `Read ${name}`][i]
        : ["Oʻqish", "Читать", "Read"][i],
      pages: pages ?? null,
      lastPage,
      stopped: two ? `${Name}: ${stopped}` : stopped,
    };
  };
  const all = [make(b.fileLang, b.totalPages, mine?.lastPageRead)];
  if (two) all.push(make(b.altFileLang, b.altTotalPages, mine?.altLastPage));
  return all.sort((x, y) => Number(y.fileLang === lang) - Number(x.fileLang === lang));
};

/** "What is inside": one item per line in the admin panel. */
export const insideItems = (b: Pick<Book, "insideUz" | "insideRu">, lang: string): string[] =>
  ((lang === "ru" ? b.insideRu : b.insideUz) ?? "")
    .split("\n")
    .map((x) => x.replace(/^\s*[-•]\s*/, "").trim())
    .filter(Boolean);
