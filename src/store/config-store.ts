import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import { langReducers, type Lang } from "./slice/lang";
import { treningCategoryReducers } from "./trening/treningCategoriesSlice";
import { treningSubCategoryReducers } from "./trening/treningSubCatSlice";
import { booksReducers } from "./books/booksSlice";
import { randomBooksReducers } from "./books/randomBook";
import { masterclassCategoryReducers } from "./masterclass/masterclassSlice";
import { lessonsReducer } from "./lessons/lessonsSlice";
import { bookCategoriesReducer } from "./bookCategories/bookCategoriesSlice";
import { cardsReducer } from "./cards/cardsSlice";
import { subscriptionsReducer } from "./subscriptions/subscriptionsSlice";
import { walletReducer } from "./wallet/walletSlice";
import { plansReducer } from "./plans/plansSlice";
import { legalReducer } from "./legal/legalSlice";
import { lessonProgressReducer } from "./lessonProgress/lessonProgressSlice";
import { drillsReducer } from "./drills/drillsSlice";

/** One store per page load, starting in the language the server drew the page in. */
export const makeStore = (lang: Lang = "uz") =>
  configureStore({
    preloadedState: { lang: { lang } },
    reducer: {
      lang: langReducers,
      treningCategory: treningCategoryReducers,
      treningSubCategory: treningSubCategoryReducers,
      books: booksReducers,
      randomBooks: randomBooksReducers,
      masterclass: masterclassCategoryReducers,
      lessons: lessonsReducer,
      bookCategories: bookCategoriesReducer,
      cards: cardsReducer,
      subscriptions: subscriptionsReducer,
      wallet: walletReducer,
      plans: plansReducer,
      legal: legalReducer,
      lessonProgress: lessonProgressReducer,
      drills: drillsReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
