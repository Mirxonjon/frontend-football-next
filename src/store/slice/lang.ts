import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Lang = "uz" | "ru" | "en";

const STORAGE_KEY = "lang";
/** The same choice as a cookie, so the server draws the page in it and the browser has nothing to redo. */
export const LANG_COOKIE = "lang";
const VALID: Lang[] = ["uz", "ru", "en"];

export const asLang = (v: string | null | undefined): Lang | null =>
  v && (VALID as string[]).includes(v) ? (v as Lang) : null;

/** Remembers the language on this browser for the client and for the server. */
export const saveLang = (lang: Lang) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* storage unavailable */
  }
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
};

export interface LangState {
  lang: Lang;
}

const initialState: LangState = { lang: "uz" };

export const { actions: langActions, reducer: langReducers } = createSlice({
  name: "lang",
  initialState,
  reducers: {
    setLang: (state, action: PayloadAction<Lang>) => {
      state.lang = action.payload;
      if (typeof window !== "undefined") saveLang(action.payload);
    },
  },
});
