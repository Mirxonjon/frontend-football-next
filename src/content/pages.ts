import {
  BOOKS_ENABLED,
  COURSES_ENABLED,
  COURSES_URL,
  MARKET_ENABLED,
  MARKET_URL,
  MASTERCLASS_ENABLED,
  TRAINING_ENABLED,
} from "@/lib/features";

const allPages = [
  {
    id: 1,
    name: "Mashgʻulotlar",
    name_ru: "Тренировки",
    name_en: "Trainings",
    path: "/training",
  },
  {
    id: 7,
    name: "Murabbiy",
    name_ru: "Тренеру",
    name_en: "Coach",
    path: "/murabbiy",
  },
  {
    id: 2,
    name: "Kurslar",
    name_ru: "Курсы",
    name_en: "Courses",
    path: COURSES_ENABLED ? COURSES_URL : "/courses",
    external: COURSES_ENABLED,
  },
  {
    id: 3,
    name: "Kutubxona",
    name_ru: "Библиотека",
    name_en: "Library",
    path: "/books",
  },
  {
    id: 4,
    name: "Masterklass",
    name_ru: "Мастер-классы",
    name_en: "Masterclass",
    path: "/masterclass",
  },
  {
    id: 5,
    name: "Obunalar",
    name_ru: "Подписки",
    name_en: "Subscriptions",
    path: "/plans",
  },
  {
    id: 6,
    name: "Market",
    name_ru: "Маркет",
    name_en: "Market",
    path: MARKET_ENABLED ? MARKET_URL : "/market",
    external: MARKET_ENABLED,
  },
];

// sections that are not ready leave the menu; their pages stay open by address
const hidden = [
  !TRAINING_ENABLED && "/training",
  !BOOKS_ENABLED && "/books",
  !MASTERCLASS_ENABLED && "/masterclass",
];

export const menu = allPages.filter((p) => !hidden.includes(p.path));
