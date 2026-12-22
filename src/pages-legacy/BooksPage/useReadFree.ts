import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import { tokens } from "@/api/tokens";
import { purchaseBook } from "../../store/books/booksSlice";

/** Free books open at once: the first tap also puts the book on the coach's shelf. */
export const useReadFree = (onError: (text: string) => void) => {
  const dispatch = useDispatch<any>();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);

  const readFree = async (bookId: number, query = "") => {
    if (!tokens.access) {
      navigate(`/login?next=${encodeURIComponent(`/books/${bookId}`)}`);
      return;
    }
    setOpening(true);
    try {
      await dispatch(purchaseBook({ bookId })).unwrap();
    } catch (err: any) {
      // 409: the book is already on the shelf
      if (err?.code !== 409) {
        onError(err?.message || "Xatolik");
        setOpening(false);
        return;
      }
    }
    navigate(`/me/books/${bookId}/read${query}`);
  };

  return { readFree, opening };
};
