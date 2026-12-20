import { TRAINING_ENABLED } from "@/lib/features";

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
    path: "https://lms.coaching-center.uz",
    external: true,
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
    path: "https://market.coaching-center.uz",
    external: true,
  },
];

export const menu = allPages.filter((p) => TRAINING_ENABLED || p.path !== "/training");
