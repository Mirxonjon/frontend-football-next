import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import { langReducers } from "./slice/lang";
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
import { tacticBoardsReducer } from "./tacticBoards/tacticBoardsSlice";
import { sessionsReducer } from "./sessions/sessionsSlice";
import { teamsReducer } from "./teams/teamsSlice";
import { seasonPlansReducer } from "./seasonPlans/seasonPlansSlice";
import { academyReducer } from "./academy/academySlice";

export const makeStore = () =>
  configureStore({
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
      tacticBoards: tacticBoardsReducer,
      sessions: sessionsReducer,
      teams: teamsReducer,
      seasonPlans: seasonPlansReducer,
      academy: academyReducer,
    },
  });

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
