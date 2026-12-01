// AUTO-GENERATED from pro-football.pages.dev Bilim content (ported 2026-11-26).
// Static bilingual (uz/ru) coaching-knowledge reference. Do not hand-edit — regenerate.
// Tabs: Maslahatlar (tips) · Yosh bosqichlari (ageStages) · Tamoyillar (principles).

export interface Loc { uz: string; ru: string; }
export type TipCategory = "method" | "game" | "kids" | "physical" | "pro";

export interface CoachingTip {
  id: string;
  category: TipCategory;
  source: string;
  title: Loc;
  body: Loc;
  cues: Loc[];
}
export interface AgeStage {
  id: string;
  ages: string;
  title: Loc;
  goal: Loc;
  profile: Loc[];
  focus: { technical: Loc[]; tactical: Loc[]; physical: Loc[]; mental: Loc[] };
  formats: Loc[];
  session: Loc;
  coachDo: Loc[];
  coachAvoid: Loc[];
  heading: Loc;
  sources: string[];
}
export interface Principle {
  id: string;
  title: Loc;
  idea: Loc;
  tips: Loc[];
  sources: string[];
}
export interface SourceBook { id: string; title: string; author: string; }

export interface TipCategoryMeta { key: TipCategory | "all"; label: Loc; }

export const TIP_CATEGORIES: TipCategoryMeta[] = [
  { key: "all", label: { uz: "Hammasi", ru: "Все" } },
  { key: "method", label: { uz: "Uslubiyat", ru: "Методика" } },
  { key: "game", label: { uz: "O'yin g'oyalari", ru: "Игровые идеи" } },
  { key: "kids", label: { uz: "Bolalar bilan ishlash", ru: "Работа с детьми" } },
  { key: "physical", label: { uz: "Jismoniy tayyorgarlik", ru: "Физподготовка" } },
  { key: "pro", label: { uz: "Professional: taktika", ru: "Профи: тактика" } },
];

export const BILIM_SOURCES: Record<string, SourceBook> = {
  "beale60": {
    "id": "beale60",
    "title": "60 ta mashg'ulot o'yini",
    "author": "Michael Beale"
  },
  "kettner": {
    "id": "kettner",
    "title": "Flexible Training Sessions 3 (Senim konspekti)",
    "author": "Thomas Kettner"
  },
  "decides": {
    "id": "decides",
    "title": "Развитие: Игрок, который решает сам (Senim)",
    "author": "Senim Football Academy"
  },
  "duray": {
    "id": "duray",
    "title": "Футбол изнутри",
    "author": "Benjamin Duray"
  },
  "iq": {
    "id": "iq",
    "title": "Soccer IQ (IQ Futbol)",
    "author": "Dan Blank"
  },
  "japan": {
    "id": "japan",
    "title": "Japan's Way (Senim konspekti)",
    "author": "JFA"
  },
  "barca": {
    "id": "barca",
    "title": "ADN Barça (Senim konspekti)",
    "author": "Paco Seirul·lo"
  },
  "fifaPhys": {
    "id": "fifaPhys",
    "title": "FIFA. Часть 8.1 Физическая подготовка",
    "author": "FIFA"
  },
  "fifaGames": {
    "id": "fifaGames",
    "title": "FIFA: 100 ta mashg'ulot o'yini",
    "author": "FIFA"
  },
  "load": {
    "id": "load",
    "title": "Balancing Physical and Tactical Load",
    "author": "E. Kyprianou, F. Farioli"
  },
  "dezerbi": {
    "id": "dezerbi",
    "title": "Модель игры Де Дзерби (Senim)",
    "author": "Senim Football Academy"
  },
  "press4w": {
    "id": "press4w",
    "title": "Выход из-под прессинга (Senim, 4 недели)",
    "author": "Senim Football Academy"
  },
  "rfs69": {
    "id": "rfs69",
    "title": "Программа подготовки футболистов 6–9 лет (методические рекомендации)",
    "author": "РФС"
  },
  "adidas1014": {
    "id": "adidas1014",
    "title": "Программа подготовки 10–14 лет (adidas, РФС, DFB)",
    "author": "adidas / РФС / DFB"
  },
  "noi1217": {
    "id": "noi1217",
    "title": "Программа подготовки футболистов 12–17 лет (проект «NOI»)",
    "author": "Федерация футбола Молдовы"
  },
  "fcb": {
    "id": "fcb",
    "title": "Основы нашей игры. Модули 1–2 (методология)",
    "author": "ФК «Барселона»"
  },
  "ssg100": {
    "id": "ssg100",
    "title": "100 игр малыми составами",
    "author": "Д. Райт (адаптация А. Горохова, 2021)"
  },
  "adidas1517": {
    "id": "adidas1517",
    "title": "Программа подготовки 15–17 лет (adidas, РФС, DFB)",
    "author": "adidas / РФС / DFB"
  },
  "epysa6": {
    "id": "epysa6",
    "title": "U6 Training Program (6 haftalik reja)",
    "author": "G. Stephenson, M. Barr (EPYSA)"
  },
  "epysa8": {
    "id": "epysa8",
    "title": "U8 Training Program",
    "author": "G. Stephenson, M. Barr (EPYSA)"
  },
  "epysa10": {
    "id": "epysa10",
    "title": "U10 Training Program",
    "author": "G. Stephenson, M. Barr (EPYSA)"
  },
  "epysa12": {
    "id": "epysa12",
    "title": "U12 Training Program",
    "author": "G. Stephenson, M. Barr (EPYSA)"
  },
  "afc24": {
    "id": "afc24",
    "title": "AFC Grassroots Charter Regulations 2024 (loyiha)",
    "author": "AFC (Osiyo futbol konfederatsiyasi)"
  },
  "fifa82": {
    "id": "fifa82",
    "title": "FIFA. Часть 8.2 Физическая подготовка (содержание)",
    "author": "FIFA"
  },
  "fifaPlan": {
    "id": "fifaPlan",
    "title": "FIFA. План тренировки",
    "author": "FIFA"
  },
  "posPlay": {
    "id": "posPlay",
    "title": "Positional Play (pozitsion o'yin)",
    "author": "Phase of Play"
  },
  "xabi": {
    "id": "xabi",
    "title": "Xabi Alonso: Positionism and Relationism",
    "author": "Phase of Play"
  },
  "ip433": {
    "id": "ip433",
    "title": "4-3-3 In Possession (to'p bizda: 4-3-3)",
    "author": "Phase of Play"
  },
  "verheijen": {
    "id": "verheijen",
    "title": "Football Periodisation (Futbol periodizatsiyasi)",
    "author": "Raymond Verheijen"
  },
  "tactPer": {
    "id": "tactPer",
    "title": "Тактическая периодизация (Taktik periodizatsiya)",
    "author": "adaptatsiya: A. Gorokhov"
  },
  "balans": {
    "id": "balans",
    "title": "Баланс физической и тактической нагрузки в футболе",
    "author": "adaptatsiya: A. Gorokhov"
  },
  "barcaAcad": {
    "id": "barcaAcad",
    "title": "Barça Academy Coaching U7–U12",
    "author": "SoccerTutor / FC Barcelona"
  },
  "deZerbi": {
    "id": "deZerbi",
    "title": "Roberto De Zerbi: The Master of Timing",
    "author": "Phase of Play"
  },
  "artDef": {
    "id": "artDef",
    "title": "The Art of Defending (himoya san'ati)",
    "author": "Phase of Play"
  },
  "vert4231": {
    "id": "vert4231",
    "title": "Vertical Play in 4-2-3-1 (Hansi Flick)",
    "author": "Phase of Play"
  }
};

export const COACHING_TIPS: CoachingTip[] = [
  {
    "id": "n1",
    "category": "method",
    "source": "decides",
    "title": {
      "uz": "O'yinchi o'zi qaror qilsin",
      "ru": "Игрок решает сам"
    },
    "body": {
      "uz": "Qarorlar o'yinda emas, mashg'ulotda tug'iladi. Agar mashg'ulotda o'yinchi o'rniga murabbiy hal qilsa, o'yinda u murabbiyni kutib turadi. Tamoyil yo'nalish beradi, aniq yo'lni esa o'yinchi tanlaydi.",
      "ru": "Решения рождаются на тренировке. Если на тренировке за игрока решает тренер, в игре игрок будет ждать тренера. Принцип даёт рамку, а путь выбирает сам игрок."
    },
    "cues": [
      {
        "uz": "Vazifani maqsad bilan bering: \"sherik burila oladigan qilib uzat\", \"chapga uzat\" emas",
        "ru": "Давайте задание с целью: «отдай так, чтобы партнёр развернулся», а не «пас налево»"
      },
      {
        "uz": "Jamoa kenglikdan foydalanmasa, baqirmang: chetdan uzatma uchun ochko qo'shing",
        "ru": "Команда не растягивает поле — не кричите, добавьте очко за пас из зоны у бровки"
      },
      {
        "uz": "Yomon qarorga javob emas, savol bering: \"Yana qanday variant bor edi?\"",
        "ru": "На плохое решение — вопрос, а не ответ: «Что ещё было?»"
      }
    ]
  },
  {
    "id": "n2",
    "category": "method",
    "source": "duray",
    "title": {
      "uz": "Cheklovlar orqali mashg'ulot",
      "ru": "Тренировка через ограничения"
    },
    "body": {
      "uz": "Ko'rish, qaror qilish va birga harakat qilish birga o'rgatiladi. Murabbiy o'yinchini emas, sharoitni boshqaradi: maydon o'lchami, o'yinchilar soni, teginishlar va ochko qoidalari kerakli xatti-harakatni o'zi chaqiradi.",
      "ru": "Воспринимать, решать и действовать вместе учатся одновременно. Тренер управляет не игроком, а условиями: размер поля, число игроков, касания и правила начисления очков сами вызывают нужное поведение."
    },
    "cues": [
      {
        "uz": "Bitta maqsad uchun bitta qoida o'zgartiring",
        "ru": "Меняйте одно правило под одну цель"
      },
      {
        "uz": "Maydonni kichraytirsangiz — tezroq qaror, kattalashtirsangiz — ko'proq vaqt",
        "ru": "Меньше поле — быстрее решения, больше — больше времени"
      },
      {
        "uz": "Bir xil harakatni turli variantda qildiring",
        "ru": "Давайте выполнять одно действие по-разному"
      }
    ]
  },
  {
    "id": "n3",
    "category": "method",
    "source": "press4w",
    "title": {
      "uz": "Mavzuni bosqichma-bosqich o'rgating",
      "ru": "Учите тему ступенями"
    },
    "body": {
      "uz": "Bosimdan chiqishni bir oyda, haftasiga ikki mashg'ulotda o'rgatish mumkin. Tartib muhim: avval qarashni, keyin oddiy harakatlanishni, shundan keyingina aldamchi harakatni o'rgating. Oddiy narsasiz murakkabini o'rgatish foydasiz.",
      "ru": "Выход из-под прессинга можно учить месяц, по два занятия в неделю. Важен порядок: сначала смотреть, потом простое смещение, и только потом обман. Учить сложное раньше простого бессмысленно."
    },
    "cues": [
      {
        "uz": "Har mashg'ulot oxirida 5 daqiqa bolalarga savol bering",
        "ru": "В конце каждого занятия 5 минут вопросов детям"
      },
      {
        "uz": "Bosimsiz boshlang, keyin haqiqiy bosim qo'shing",
        "ru": "Начинайте без давления, потом добавляйте настоящее"
      }
    ]
  },
  {
    "id": "n4",
    "category": "method",
    "source": "barca",
    "title": {
      "uz": "O'yin o'ynab o'rganiladi",
      "ru": "Игру проходят, а не заучивают"
    },
    "body": {
      "uz": "Barselona uslubi stol ortida o'ylab topilmagan, odamlar birga o'ynashidan o'sib chiqqan. Uni tayyor qoidalar to'plami sifatida berib bo'lmaydi, har bir jamoa uni qaytadan o'tishi kerak. Tayanchlar: aql, intizom va iste'dod.",
      "ru": "Стиль «Барсы» не придуман за столом — он вырос из того, как люди играли вместе. Его нельзя передать готовым набором правил, каждая команда проходит его заново. Опоры: ум, дисциплина, талант."
    },
    "cues": [
      {
        "uz": "Mashqlarda o'yin holatlari bo'lsin, yolg'iz takrorlash emas",
        "ru": "В упражнениях — игровые ситуации, а не повторение в одиночку"
      },
      {
        "uz": "Jamoaning o'yin g'oyasini bir sahifaga yozib qo'ying",
        "ru": "Запишите идею игры команды на одну страницу"
      }
    ]
  },
  {
    "id": "n5",
    "category": "game",
    "source": "iq",
    "title": {
      "uz": "Tez — doim sekindan yaxshi",
      "ru": "Быстро всегда лучше медленно"
    },
    "body": {
      "uz": "Maydonda eng tez narsa — to'p. Vazifani bir teginishda bajara olsangiz, ikkita qilmang. Sekin o'yin raqibga qayta tizilishga vaqt beradi.",
      "ru": "Самое быстрое на поле — мяч. Если можно сделать в одно касание, не делайте в два. Медленная игра даёт сопернику время перестроиться."
    },
    "cues": [
      {
        "uz": "20 metrga yugurgandan ko'ra pas tezroq",
        "ru": "Пас быстрее, чем бег с мячом на 20 метров"
      },
      {
        "uz": "Mashg'ulotda bir teginish cheklovini qo'ying, keyin oddiy o'yinga o'tkazing",
        "ru": "Дайте ограничение в одно касание, потом переносите в обычную игру"
      }
    ]
  },
  {
    "id": "n6",
    "category": "game",
    "source": "iq",
    "title": {
      "uz": "Joyidan o'ynang",
      "ru": "Играйте с места"
    },
    "body": {
      "uz": "To'pni oldinga uzoq tashlab yugurish o'rniga, qabul qilib darhol uzating yoki zarba bering. Raqib 10 metr narida bo'lsa, bu sizning vaqtingiz. Birinchi teginishda unga yaqinlashib, ustunlikni yo'qotmang.",
      "ru": "Вместо того чтобы набрасывать мяч себе вперёд и бежать, примите и сразу отдайте или бейте. Если соперник в 10 метрах, это ваше время. Не теряйте преимущество, приближаясь к нему первым касанием."
    },
    "cues": [
      {
        "uz": "Videoda joyidan qilingan uzatmalarni sanang",
        "ru": "Посчитайте по видео передачи с места"
      },
      {
        "uz": "To'pni qabul qilib, darhol oldinga qarashga o'rgating",
        "ru": "Учите принимать и сразу смотреть вперёд"
      }
    ]
  },
  {
    "id": "n7",
    "category": "game",
    "source": "iq",
    "title": {
      "uz": "Maydonda foydali gapiring",
      "ru": "Говорите на поле по делу"
    },
    "body": {
      "uz": "Sherigingiz ismini baqirish yordam bermaydi. Qisqa va aniq ma'lumot bering: \"Orqada!\", \"Buril!\", \"Vaqt bor!\". Bajarib bo'lmaydigan uzatmani so'ramang.",
      "ru": "Кричать имя партнёра бесполезно. Давайте короткую и точную информацию: «Сзади!», «Разворачивайся!», «Время есть!». Не просите невозможный пас."
    },
    "cues": [
      {
        "uz": "Jamoa bilan 5–6 ta umumiy so'z kelishib oling",
        "ru": "Договоритесь с командой о 5–6 общих словах"
      },
      {
        "uz": "Mashqda faqat foydali gap bilan ochko bering",
        "ru": "В упражнении давайте очко только за полезную подсказку"
      }
    ]
  },
  {
    "id": "n8",
    "category": "game",
    "source": "iq",
    "title": {
      "uz": "Uzatma burchagini toping",
      "ru": "Найдите угол для паса"
    },
    "body": {
      "uz": "To'pli sherigingiz o'rniga o'zingizni qo'ying: u sizni ko'ryaptimi? Himoyachi orqasidagi \"o'lik zonada\" turmang, uzatma chizig'iga chiqing. To'pni himoyachidan uzoqdagi oyoq bilan qabul qiling va sherikka ham shu oyoqqa uzating.",
      "ru": "Поставьте себя на место партнёра с мячом: видит ли он вас? Не стойте в «мёртвой зоне» за защитником, выходите на линию паса. Принимайте мяч дальней от защитника ногой и отдавайте партнёру в такую же ногу."
    },
    "cues": [
      {
        "uz": "Burchak noto'g'ri bo'lsa mashqni to'xtatib ko'rsating",
        "ru": "Если угол неверный — остановите упражнение и покажите"
      },
      {
        "uz": "\"Qaysi oyoqqa uzatasan?\" deb so'rang",
        "ru": "Спрашивайте: «В какую ногу отдашь?»"
      }
    ]
  },
  {
    "id": "n9",
    "category": "game",
    "source": "kettner",
    "title": {
      "uz": "Markaz orqali — narigi tomonga",
      "ru": "Через центр — на другую сторону"
    },
    "body": {
      "uz": "To'p markazga kelib, kelgan tomoniga emas, boshqa chiziq orqali chiqsa, raqib bir tomonga tortiladi va narigi tomonda joy ochiladi. Bitta mashg'ulot — bitta g'oya, uch xil mashqda.",
      "ru": "Мяч приходит в центр и уходит не туда, откуда пришёл, а через другую линию: соперник смещается на одну сторону, на другой открывается место. Одна тренировка — одна мысль в трёх упражнениях."
    },
    "cues": [
      {
        "uz": "Kattaroq ustunlikdan kichik o'yinga o'ting",
        "ru": "Идите от большого перевеса к малой игре"
      },
      {
        "uz": "Oxirida 6×6 yoki 7×7 o'yinga o'tkazing",
        "ru": "В конце перенесите в игру 6×6 или 7×7"
      }
    ]
  },
  {
    "id": "n10",
    "category": "game",
    "source": "dezerbi",
    "title": {
      "uz": "To'pni yo'qotmasdan qarshi hujum",
      "ru": "Контратака без потери мяча"
    },
    "body": {
      "uz": "Qarshi hujum gol uchun eng yaxshi payt, lekin buning uchun avval to'pni yo'qotish kerak. Boshqa yo'l: o'z yarimingizda to'pni sabr bilan aylantirib, raqibni bosimga chorlang, so'ng ochilgan bo'sh joyga tez hujum qiling. Jalb qilmasangiz, tuzoq ham bo'lmaydi.",
      "ru": "Контратака — лучший момент для гола, но для неё надо потерять мяч. Другой путь: терпеливо катать мяч у себя, вызывая соперника на прессинг, и быстро атаковать открывшееся место. Нет приманки — нет ловушки."
    },
    "cues": [
      {
        "uz": "Ikkinchi rejani oldindan tayyorlang",
        "ru": "Второй план готовьте заранее"
      },
      {
        "uz": "Qanot o'yinchisiga rolini tushuntiring",
        "ru": "Объясните вингеру его роль"
      }
    ]
  },
  {
    "id": "n11",
    "category": "kids",
    "source": "japan",
    "title": {
      "uz": "12 yoshgacha pozitsiyaga bog'lamang",
      "ru": "До 12 лет не закрепляйте позицию"
    },
    "body": {
      "uz": "Bolalarni erta pozitsiyaga bog'lash rivojlanishni cheklaydi. 7×7 da har bir bola mavsumda kamida ikki chiziqda o'ynasin. Barcha pozitsiyalar uchun umumiy: bosim ostida qabul va qaror, hujumda va himoyada 1×1.",
      "ru": "Раннее закрепление за позицией ограничивает развитие. В 7×7 каждый за сезон играет минимум на двух линиях. Общее для всех позиций: приём и решение под давлением, 1×1 в атаке и в обороне."
    },
    "cues": [
      {
        "uz": "Har 5 daqiqada pozitsiyalarni almashtiring",
        "ru": "Меняйте позиции каждые 5 минут"
      },
      {
        "uz": "13–16 yoshda pozitsiya profillarini bering",
        "ru": "В 13–16 лет давайте профили позиций"
      }
    ]
  },
  {
    "id": "n12",
    "category": "kids",
    "source": "japan",
    "title": {
      "uz": "Qoida so'zdan kuchli",
      "ru": "Правило сильнее слов"
    },
    "body": {
      "uz": "Yaponiya kamchiliklarni ma'ruza bilan emas, o'yin formati bilan tuzatdi. Bolalarga kerakli harakatni qoida va ochko orqali chaqiring.",
      "ru": "Япония исправляла слабые места не лекциями, а форматом игры. Нужное действие вызывайте правилом и очками."
    },
    "cues": [
      {
        "uz": "7×7 da oldinga pasdan keyingi gol uchun qo'shimcha ochko",
        "ru": "В 7×7 доп. очко за гол после паса вперёд"
      },
      {
        "uz": "10–11 yoshdan o'yinni darvozabondan markaziy himoyachi orqali boshlang",
        "ru": "С 10–11 лет начинайте игру от вратаря через центрального защитника"
      }
    ]
  },
  {
    "id": "n13",
    "category": "kids",
    "source": "japan",
    "title": {
      "uz": "Iste'dodli \"xudbin\"ni sindirmang",
      "ru": "Не ломайте «неудобный» талант"
    },
    "body": {
      "uz": "Individuallik muhim, ammo haddan tashqari xudbinlik emas. Murabbiy vazifasi — bunday o'yinchini jamoaga moslashtirish, uni bostirmaslik. 13 yoshgacha bir teginish cheklovini doimiy qo'ymang.",
      "ru": "Индивидуальность важна, крайний эгоизм — нет. Задача тренера — встроить такого игрока в команду, а не подавить. До 13 лет не ставьте постоянное ограничение в одно касание."
    },
    "cues": [
      {
        "uz": "Driblingni taqiqlamang, qachon kerakligini o'rgating",
        "ru": "Не запрещайте обводку, учите когда она уместна"
      }
    ]
  },
  {
    "id": "n14",
    "category": "kids",
    "source": "japan",
    "title": {
      "uz": "Futbolda qolganlar ham muvaffaqiyat",
      "ru": "Успех — и те, кто остался в футболе"
    },
    "body": {
      "uz": "Faqat yuqoriga chiqqanlarni emas, futbolni davom ettirayotgan bolalarni ham muvaffaqiyat deb hisoblang. Bolalarni erta \"jiddiy\" va \"ko'ngil uchun\"ga bo'lmang.",
      "ru": "Считайте успехом не только тех, кто пошёл дальше, но и тех, кто продолжает играть. Не делите детей рано на «серьёзных» и «для души»."
    },
    "cues": [
      {
        "uz": "Mavsum oxirida necha bola o'ynashda davom etayotganini sanang",
        "ru": "В конце сезона посчитайте, сколько детей продолжают играть"
      }
    ]
  },
  {
    "id": "n15",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Bolalar o'z tezligida yugursin",
      "ru": "Дети бегают в своём темпе"
    },
    "body": {
      "uz": "Butun jamoani eng chidamli o'yinchi tezligida yugurtirish noto'g'ri va xavfli. 12–15 yoshli bolalarga chidamlilik ishida o'z tezligida yugurishga ruxsat bering. Og'ir anaerob interval mashg'ulotlar 15 yoshgacha mos emas.",
      "ru": "Заставлять всю команду держать темп самого выносливого неправильно и опасно. Детям 12–15 лет в работе на выносливость разрешайте бегать в своём темпе. Тяжёлые анаэробные интервалы не подходят до 15 лет."
    },
    "cues": [
      {
        "uz": "Nafas, yuz ifodasi va holatini kuzating",
        "ru": "Следите за дыханием, лицом и состоянием"
      },
      {
        "uz": "Taxminiy maksimal puls: 220 − yosh",
        "ru": "Примерный максимальный пульс: 220 − возраст"
      },
      {
        "uz": "O'yinchilarni chidamlilik bo'yicha 4–5 guruhga bo'lish mumkin",
        "ru": "Можно делить на 4–5 групп по выносливости"
      },
      {
        "uz": "Og'ir interval mashg'ulotni o'yindan 3 kun oldin o'tkazmang",
        "ru": "Тяжёлые интервалы не проводите за 3 дня до игры"
      }
    ]
  },
  {
    "id": "n16",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Kuch: avval o'z vazni bilan",
      "ru": "Сила: сначала с весом тела"
    },
    "body": {
      "uz": "Mushaklarni yoshlikdan rivojlantirish kerak, lekin boshlanishi o'z tana vazni bilan mashqlar. Aylanma mashg'ulot: har mashq 15–30 soniya, 2–3 seriya. Yengil og'irlik faqat mushaklar yetarli rivojlangandan keyin.",
      "ru": "Мышцы нужно развивать с раннего возраста, но начинать с упражнений с весом тела. Круговая тренировка: 15–30 секунд на упражнение, 2–3 подхода. Лёгкие отягощения — только при достаточном мышечном развитии."
    },
    "cues": [
      {
        "uz": "Kuch mashqlarini muvozanat va koordinatsiya bilan birga qiling",
        "ru": "Сочетайте силу с балансом и координацией"
      }
    ]
  },
  {
    "id": "n17",
    "category": "physical",
    "source": "fifaGames",
    "title": {
      "uz": "Jismoniy tayyorgarlik — to'p bilan",
      "ru": "Физподготовка — с мячом"
    },
    "body": {
      "uz": "Kichik tarkibli o'yinlar futbol harakatlarini jismoniy tayyorgarlik bilan birlashtiradi. O'yinchilar sonini, maydon o'lchamini va vaqtni o'zgartirib, yuklamani boshqarish mumkin.",
      "ru": "Игры в малых составах соединяют футбольные действия с физподготовкой. Меняя число игроков, размер поля и время, можно управлять нагрузкой."
    },
    "cues": [
      {
        "uz": "Kam o'yinchi + kichik maydon = yuqori intensivlik",
        "ru": "Мало игроков + маленькое поле = высокая интенсивность"
      },
      {
        "uz": "Qisqa seriyalar va to'liq dam",
        "ru": "Короткие серии и полный отдых"
      }
    ]
  },
  {
    "id": "n18",
    "category": "physical",
    "source": "load",
    "title": {
      "uz": "Har harakat — qaror, texnika va jismoniy ish",
      "ru": "Каждое действие — решение, техника и физика"
    },
    "body": {
      "uz": "O'yindagi har bir harakatda qaror (taktika), mahorat (texnika), harakat (jismoniy) va his-tuyg'u bor. Shuning uchun jismoniy va taktik yuklamani birga rejalashtiring va kuzatib boring: shunda natija o'sadi, jarohat xavfi kamayadi.",
      "ru": "В каждом игровом действии есть решение (тактика), навык (техника), движение (физика) и эмоции. Поэтому физическую и тактическую нагрузку планируйте и отслеживайте вместе: растёт результат, падает риск травм."
    },
    "cues": [
      {
        "uz": "Taktik mashqni rejalashtirganda uning jismoniy og'irligini ham hisoblang",
        "ru": "Планируя тактическое упражнение, учитывайте и его физическую нагрузку"
      },
      {
        "uz": "Har mashg'ulot davomiyligi va og'irligini yozib boring",
        "ru": "Записывайте длительность и тяжесть каждой тренировки"
      }
    ]
  },
  {
    "id": "n19",
    "category": "method",
    "source": "fifaPlan",
    "title": {
      "uz": "Mashg'ulot tuzilishi: 3 qism",
      "ru": "Структура тренировки: 3 части"
    },
    "body": {
      "uz": "Mashg'ulot 80–100 daqiqa. Badan qizdirish 15–20 daqiqa: sekindan tezga, yoshlarda to'p bilan koordinatsiya; mazmuni asosiy qism bilan bog'liq. Asosiy qism 50–60 (70 gacha) daqiqa: aniq maqsad, o'yinga o'xshash vaziyatlar. Yakun 10–15 daqiqa: yengil yugurish, cho'zilish, suv va suhbat.",
      "ru": "Тренировка 80–100 минут. Разминка 15–20 минут: от медленного к быстрому, у юных — координация с мячом, связана с основной частью. Основная часть 50–60 (до 70) минут: чёткая цель, ситуации как в матче. Заминка 10–15 минут: лёгкий бег, растяжка, вода и разговор."
    },
    "cues": [
      {
        "uz": "Yoshlarda o'yinning o'zi vaqtning 50–60% bo'lsin",
        "ru": "У юных сама игра — 50–60% времени"
      },
      {
        "uz": "Dam paytida ham iloji boricha to'p bilan",
        "ru": "Даже во время отдыха — по возможности с мячом"
      },
      {
        "uz": "Yakunda mashg'ulotni baholang va yangi maqsad qo'ying",
        "ru": "В конце оцените занятие и поставьте новую цель"
      }
    ]
  },
  {
    "id": "n20",
    "category": "method",
    "source": "fifaPlan",
    "title": {
      "uz": "Mavsumni davrlarga bo'ling",
      "ru": "Делите сезон на периоды"
    },
    "body": {
      "uz": "Yil tayyorgarlik, musobaqa va o'tish davrlariga bo'linadi. Tayyorgarlik odatda 6–8 hafta, birinchi natija 6–10 haftadan keyin ko'rinadi. Musobaqa davri haftalik sikllarga bo'linadi. Yoshlarda natijadan qat'i nazar o'rganish maqsadlari ustuvor bo'lib qoladi.",
      "ru": "Год делится на подготовительный, соревновательный и переходный периоды. Подготовка обычно 6–8 недель, первый эффект виден через 6–10 недель. Соревновательный период делится на недельные циклы. У юных учебные цели остаются главными независимо от результата."
    },
    "cues": [
      {
        "uz": "Mavsum boshlanishidan oldin yillik reja tuzing",
        "ru": "Составьте годовой план до начала сезона"
      },
      {
        "uz": "Rejada o'yinlar jadvali, maydon va jihozlarni hisobga oling",
        "ru": "Учитывайте календарь игр, поле и инвентарь"
      }
    ]
  },
  {
    "id": "n21",
    "category": "kids",
    "source": "adidas1014",
    "title": {
      "uz": "Yil bloklar bo'yicha",
      "ru": "Год по тематическим блокам"
    },
    "body": {
      "uz": "10–14 yoshda yil 8 ta texnika blokiga bo'linadi: olib yurish va olish, olish, to'psiz harakat, pas, qabul, zarba, bosh bilan o'yin, olib yurish+aldash+zarba. Har blok yilda kamida bir marta o'tiladi; takror ko'pi bilan ikki marta va ketma-ket emas.",
      "ru": "В 10–14 лет год делится на 8 технических блоков: ведение и отбор, отбор, перемещения без мяча, передача, приём, удар, удар головой, связка ведение+финт+удар. Каждый блок проходится минимум раз в год; повтор не больше двух раз и не подряд."
    },
    "cues": [
      {
        "uz": "Har mashg'ulotda: asosiy texnika + taktika + jismoniy vazifa",
        "ru": "В каждом занятии: основная техника + тактика + физическая задача"
      },
      {
        "uz": "Hafta oxirida mini-turnir 4×4 yoki 8×8",
        "ru": "В конце недели мини-турнир 4×4 или 8×8"
      },
      {
        "uz": "\"Tayyor reja\" tugmasida har blok uchun shablon bor",
        "ru": "Под кнопкой «Готовый план» есть шаблон каждого блока"
      }
    ]
  },
  {
    "id": "n22",
    "category": "physical",
    "source": "adidas1014",
    "title": {
      "uz": "Qachon to'xtatish, qachon davom ettirish",
      "ru": "Когда остановить, когда продолжать"
    },
    "body": {
      "uz": "Seriya birinchi charchoq belgilarigacha davom etadi: bolalar beixtiyor to'xtay boshlaydi yoki davom ettirishdan bosh tortadi — shunda to'xtating. Dam to'liq tiklanguncha: o'yinchi o'zi to'p bilan o'ynay boshlaydi, puls taxminan 120 ga tushadi.",
      "ru": "Подход длится до первых признаков утомления: дети непроизвольно останавливаются или отказываются продолжать — тогда остановите. Отдых — до полного восстановления: игрок сам начинает играть с мячом, пульс опускается примерно до 120."
    },
    "cues": [
      {
        "uz": "Pulsni yurak sohasida qo'l bilan o'lchash mumkin",
        "ru": "Пульс можно измерить рукой в области сердца"
      },
      {
        "uz": "Bir seriya 3 daqiqadan oshmasin",
        "ru": "Один подход не дольше 3 минут"
      }
    ]
  },
  {
    "id": "n23",
    "category": "game",
    "source": "adidas1517",
    "title": {
      "uz": "15–17 yosh: uch zona bo'yicha taktika",
      "ru": "15–17 лет: тактика по трём зонам"
    },
    "body": {
      "uz": "15–17 yoshda asosiy mavzu — guruh taktikasi. Bloklar maydonni uch zonaga bo'ladi: hujumda — himoya zonasidan boshlash, o'rta zonada rivojlantirish, hujum zonasida yakunlash; himoyada — har zonada qarshi turish. Har blokka o'tish fazasi qo'shiladi.",
      "ru": "В 15–17 лет главная тема — групповая тактика. Блоки делят поле на три зоны: в атаке — начало в зоне обороны, развитие в средней, завершение в зоне атаки; в обороне — противодействие в каждой зоне. К каждому блоку добавляется фаза перехода."
    },
    "cues": [
      {
        "uz": "Hujum blokidan keyin shu zonadagi himoya blokini o'ting",
        "ru": "После блока атаки пройдите блок обороны в той же зоне"
      },
      {
        "uz": "Har mashqda to'p yo'qotilgandan keyingi harakatni ham o'rgating",
        "ru": "В каждом упражнении учите и действия после потери"
      }
    ]
  },
  {
    "id": "n24",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Futbolda tezlikning olti turi",
      "ru": "Шесть видов скорости в футболе"
    },
    "body": {
      "uz": "O'yinchi bir o'yinda 100–150 marta sprint qiladi, o'rtacha 20 metrga. Lekin tezlik faqat yugurish emas: vaziyatni ko'rish va qaror qilish tezligi, signalga reaksiya, start (birinchi qadamlar), to'p bilan va to'psiz harakat tezligi, tezlanish va tezlikni uzoq ushlab turish — hammasi alohida rivojlantiriladi.",
      "ru": "За матч игрок делает 100–150 спринтов, в среднем по 20 метров. Но скорость — это не только бег: скорость восприятия и решения, реакция на сигнал, стартовая скорость (первые шаги), скорость действий с мячом и без, ускорение и выносливость скорости развиваются отдельно."
    },
    "cues": [
      {
        "uz": "Reaksiya uchun ko'rish va eshitish signallaridan foydalaning",
        "ru": "Для реакции используйте зрительные и звуковые сигналы"
      },
      {
        "uz": "Tezlikni to'p bilan ham, to'psiz ham mashq qiling",
        "ru": "Тренируйте скорость и с мячом, и без мяча"
      },
      {
        "uz": "Qaror tezligini kichik o'yinlarda rivojlantiring",
        "ru": "Скорость решений развивайте в малых играх"
      }
    ]
  },
  {
    "id": "n25",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Sprint: qisqa, kuchli va to'liq dam bilan",
      "ru": "Спринт: коротко, мощно и с полным отдыхом"
    },
    "body": {
      "uz": "O'yindagi sprintlar asosan 10–40 metr, ular 2–8 soniyalik portlovchi harakat. 60–100 metrlik yugurishlar esa boshqa, charchoqli energiya tizimini ishlatadi. Tezlikni rivojlantirish uchun sprint qisqa va maksimal bo'lishi, seriyalar orasida esa o'yinchi to'liq tiklanishi kerak.",
      "ru": "Спринты в игре в основном 10–40 метров — это взрывные усилия по 2–8 секунд. Забеги на 60–100 метров работают уже в другой, утомительной энергосистеме. Чтобы развивать скорость, спринт должен быть коротким и максимальным, а между сериями игрок должен полностью восстановиться."
    },
    "cues": [
      {
        "uz": "Tezlik mashqini badan qizdirishdan keyin, charchoqdan oldin qiling",
        "ru": "Скорость — после разминки, пока игроки свежие"
      },
      {
        "uz": "Charchagan o'yinchi tezlikni emas, chidamlilikni mashq qiladi",
        "ru": "Уставший игрок тренирует уже не скорость, а выносливость"
      },
      {
        "uz": "Sprintni to'p yoki raqib bilan tugatib, o'yinga yaqinlashtiring",
        "ru": "Заканчивайте спринт мячом или соперником, чтобы было ближе к игре"
      }
    ]
  },
  {
    "id": "n26",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Koordinatsiya — har qanday texnikaning asosi",
      "ru": "Координация — основа любой техники"
    },
    "body": {
      "uz": "Koordinatsiya (chaqqonlik) o'yinchiga harakatini boshqarish va tuzatishga yordam beradi. Unda beshta qism bor: makonda to'g'ri yo'nalish olish, tez reaksiya, his qilish va farqlash (masalan, pas kuchi), muvozanat (kurashdan keyin ham) va ritm (tezlashib-sekinlashish, dribling).",
      "ru": "Координация (ловкость) позволяет игроку управлять движениями и исправлять их. В ней пять частей: ориентация в пространстве, быстрая реакция, дифференцирование (например, сила паса), равновесие (в том числе после борьбы) и ритм (ускорение и замедление, дриблинг)."
    },
    "cues": [
      {
        "uz": "Har mashg'ulotda 10 daqiqa koordinatsiya mashqi bering",
        "ru": "Каждое занятие давайте 10 минут на координацию"
      },
      {
        "uz": "Narvon, halqa, to'siq va arqondan estafetalarda foydalaning",
        "ru": "Используйте лесенку, обручи, барьеры и скакалку в эстафетах"
      },
      {
        "uz": "Mashqlarni ikkala oyoq va ikkala tomonga bajaring",
        "ru": "Выполняйте упражнения обеими ногами и в обе стороны"
      }
    ]
  },
  {
    "id": "n27",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Egiluvchanlik: harakatdan oldin dinamik, keyin statik",
      "ru": "Гибкость: до нагрузки динамика, после — статика"
    },
    "body": {
      "uz": "Egiluvchanlik bo'g'im harakatchanligi va mushaklarning cho'zilish qobiliyatidan iborat. Futbolchi uchun u gimnastikachidek muhim emas, lekin jarohatlarning oldini olish va zarba, to'p nazorati uchun kerak. Yosh, harorat va kun vaqti ham egiluvchanlikka ta'sir qiladi.",
      "ru": "Гибкость складывается из подвижности суставов и способности мышц к растяжению. Футболисту она нужна не так, как гимнасту, но важна для профилактики травм, удара и контроля мяча. На гибкость влияют возраст, температура и время суток."
    },
    "cues": [
      {
        "uz": "Mashg'ulot boshida dinamik cho'zilish qiling",
        "ru": "В начале занятия — динамическая растяжка"
      },
      {
        "uz": "Statik cho'zilishni yakuniy qismda qiling",
        "ru": "Статическую растяжку делайте в заминке"
      },
      {
        "uz": "Sovuq havoda badan qizdirishni uzaytiring",
        "ru": "В холод удлиняйте разминку"
      }
    ]
  },
  {
    "id": "n28",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Kuch nima uchun kerak",
      "ru": "Зачем футболисту сила"
    },
    "body": {
      "uz": "Futbolchining kuchi faqat oyoqda emas, butun tanada. Kuch tezlikni, startni, sakrashni, zarba kuchini, yakkama-yakka kurashni va o'ziga ishonchni oshiradi. Eng muhimi — bo'g'im, mushak va boylamlar jarohatining oldini oladi.",
      "ru": "Сила футболиста не только в ногах, а во всём теле. Она повышает скорость, старт, прыжок, силу удара, единоборства и уверенность в себе. И главное — защищает от травм суставов, мышц и связок."
    },
    "cues": [
      {
        "uz": "Kor (qorin va bel) mashqlarini muntazam qiling",
        "ru": "Регулярно делайте упражнения на кор (пресс и спина)"
      },
      {
        "uz": "Kuchni texnikani to'g'ri o'rgangandan keyin oshiring",
        "ru": "Наращивайте силу после освоения правильной техники"
      }
    ]
  },
  {
    "id": "n29",
    "category": "physical",
    "source": "fifaGames",
    "title": {
      "uz": "Tezlik va koordinatsiyaning eng qulay yoshi — 7 atrofida",
      "ru": "Лучший возраст для скорости и координации — около 7 лет"
    },
    "body": {
      "uz": "Oyoq va qo'l harakatlari tezligini rivojlantirish uchun eng muhim davr yetti yosh atrofida. Agar bu sifat erta yoshda rivojlanmasa, balog'atdan keyin uni rivojlantirish qiyin. Tez harakatlar keyinchalik murakkab texnikani o'rganishni ham osonlashtiradi.",
      "ru": "Самый важный период для развития быстроты движений ног и рук — около семи лет. Если не развить это качество рано, после полового созревания это сделать трудно. Быстрые движения потом облегчают и освоение сложной техники."
    },
    "cues": [
      {
        "uz": "Kichik bolalar bilan quvlashmachoq va estafetalar o'ynang",
        "ru": "С малышами играйте в догонялки и эстафеты"
      },
      {
        "uz": "Ko'rish, eshitish signallari bo'yicha yo'nalishni o'zgartirishni qo'shing",
        "ru": "Добавляйте смену направления по зрительным и звуковым сигналам"
      }
    ]
  },
  {
    "id": "n30",
    "category": "physical",
    "source": "fifaGames",
    "title": {
      "uz": "Kuch mashqlari yoshga qarab",
      "ru": "Силовая работа по возрасту"
    },
    "body": {
      "uz": "Mushaklarni mustahkamlash U-15 yoshida boshlanishi mumkin: o'z tana vazni va kichik jihozlar (tibbiy to'p, yengil og'irliklar) bilan aylanma mashg'ulot. Shu yoshda yengil sakrash (pliometrika) mashqlari suyaklarni mustahkamlaydi. U-17 dan keyin, o'sish cho'qqisidan so'ng, maksimal va portlovchi kuch ustuvor bo'ladi.",
      "ru": "Укрепление мышц можно начинать с U-15: круговая тренировка с весом тела и малым инвентарём (медбол, лёгкие отягощения). В этом возрасте лёгкие прыжковые (плиометрические) упражнения укрепляют кости. С U-17, после пика роста, на первое место выходят максимальная и взрывная сила."
    },
    "cues": [
      {
        "uz": "Avval texnika, keyin og'irlik",
        "ru": "Сначала техника, потом вес"
      },
      {
        "uz": "Yuklamani asta-sekin oshiring",
        "ru": "Увеличивайте нагрузку постепенно"
      }
    ]
  },
  {
    "id": "n31",
    "category": "physical",
    "source": "fifaGames",
    "title": {
      "uz": "Muvozanat va propriotseptsiya",
      "ru": "Баланс и проприоцепция"
    },
    "body": {
      "uz": "Muvozanat mashqlari to'piq va tizza jarohatlarining oldini olishga yordam beradi. U-15 dan to'p bilan jonglyorlik, qum ustida yoki yalangoyoq o'ynash bilan boshlash mumkin, U-17 dan muvozanat to'plaridan foydalaniladi. Haftasiga taxminan 20 daqiqa yetarli.",
      "ru": "Упражнения на баланс помогают предотвращать травмы голеностопа и колена. С U-15 можно начинать с жонглирования, игры на песке или босиком, с U-17 — использовать балансировочные мячи. Примерно 20 минут в неделю достаточно."
    },
    "cues": [
      {
        "uz": "Bu mashqlarni maydonni aylanib yugurish o'rniga badan qizdirishga qo'shing",
        "ru": "Включайте их в разминку вместо кругов вокруг поля"
      },
      {
        "uz": "Bir oyoqda turib to'pni o'ynatish — oddiy va foydali",
        "ru": "Набивание мяча стоя на одной ноге — просто и полезно"
      }
    ]
  },
  {
    "id": "n32",
    "category": "physical",
    "source": "fifaGames",
    "title": {
      "uz": "Interval mashqlari to'p bilan",
      "ru": "Интервальная работа с мячом"
    },
    "body": {
      "uz": "O'yinning o'zi intervallardan iborat. Shuning uchun 10–20, 15–15 yoki 30–30 soniyalik (ish – dam) aralash mashqlarni to'p nazorati bilan barcha yoshlarda qo'llash mumkin. Intensivlik va to'pga tegishlar sonini maqsadga qarab o'zgartiring.",
      "ru": "Сама игра состоит из интервалов. Поэтому смешанную работу 10–20, 15–15 или 30–30 секунд (работа – отдых) с контролем мяча можно применять во всех возрастах. Интенсивность и число касаний меняйте под цель."
    },
    "cues": [
      {
        "uz": "Ish va dam vaqtini sekundomer bilan aniq ushlang",
        "ru": "Точно держите время работы и отдыха по секундомеру"
      },
      {
        "uz": "Kichik bolalar uchun interval o'rniga 2×2 o'yinlardan foydalaning",
        "ru": "Для младших вместо интервалов используйте игры 2×2"
      }
    ]
  },
  {
    "id": "n33",
    "category": "physical",
    "source": "adidas1517",
    "title": {
      "uz": "Maydon o'lchami yuklamani boshqaradi",
      "ru": "Размер поля управляет нагрузкой"
    },
    "body": {
      "uz": "Katta maydon umumiy va maxsus chidamlilikka ko'proq talab qo'yadi, lekin texnika va taktikani osonlashtiradi: joy ko'p — qaror uchun vaqt ko'p. Kichik maydon esa tez qaror, texnika va tezlik-kuch sifatlarini talab qiladi.",
      "ru": "Большое поле сильнее нагружает общую и специальную выносливость, но упрощает технику и тактику: больше места — больше времени на решение. Маленькое поле требует быстрых решений, техники и скоростно-силовых качеств."
    },
    "cues": [
      {
        "uz": "Chidamlilik uchun maydonni kattalashtiring",
        "ru": "Для выносливости увеличьте поле"
      },
      {
        "uz": "Tezkor qaror uchun maydonni kichraytiring",
        "ru": "Для быстрых решений уменьшите поле"
      },
      {
        "uz": "O'yinchilar sonini o'zgartirish ham yuklamani o'zgartiradi",
        "ru": "Изменение числа игроков тоже меняет нагрузку"
      }
    ]
  },
  {
    "id": "n34",
    "category": "physical",
    "source": "load",
    "title": {
      "uz": "Haftani uch qismga bo'ling",
      "ru": "Делите неделю на три части"
    },
    "body": {
      "uz": "Haftada bitta o'yin bo'lsa, hafta uch qismdan iborat: o'yindan keyin tiklanish, keyin asosiy yuklama kunlari (bir kun kuch, bir kun chidamlilik) va o'yin oldidan yuklamani kamaytirish. Rejani tuzishda o'yin uslubi, o'yinchilarning holati, mavsum davri va tarkibni hisobga oling.",
      "ru": "Если в неделю одна игра, неделя делится на три части: восстановление после игры, затем дни основной нагрузки (день силы и день выносливости) и снижение нагрузки перед игрой. Составляя план, учитывайте модель игры, состояние игроков, период сезона и состав."
    },
    "cues": [
      {
        "uz": "O'yindan keyingi kun — yengil tiklanish",
        "ru": "День после игры — лёгкое восстановление"
      },
      {
        "uz": "O'yin oldidan qisqa va tez mashqlar, og'ir yuklama yo'q",
        "ru": "Перед игрой — коротко и быстро, без тяжёлой нагрузки"
      }
    ]
  },
  {
    "id": "n35",
    "category": "physical",
    "source": "load",
    "title": {
      "uz": "O'ynagandek mashq qiling",
      "ru": "Тренируйтесь так, как играете"
    },
    "body": {
      "uz": "Mashg'ulot oddiydan murakkabga boradi: alohida jismoniy ish → texnik va kichik maydon mashqlari → o'yin modeli bo'yicha taktik ish → o'yin. Hammasi bir-biriga bog'langan. Jismoniy tayyorgarlik murabbiyi va bosh murabbiy bitta tilda gaplashishi kerak.",
      "ru": "Тренировка идёт от простого к сложному: изолированная физическая работа → технические упражнения и малые площадки → тактика по модели игры → игра. Всё связано между собой. Тренер по физподготовке и главный тренер должны говорить на одном языке."
    },
    "cues": [
      {
        "uz": "Har mashqda o'yinda kerak bo'ladigan harakatni qidiring",
        "ru": "В каждом упражнении ищите действие, нужное в игре"
      },
      {
        "uz": "Oddiy qiling",
        "ru": "Делайте просто"
      }
    ]
  },
  {
    "id": "n36",
    "category": "kids",
    "source": "rfs69",
    "title": {
      "uz": "6–9 yosh: to'rt bosqich",
      "ru": "6–9 лет: четыре этапа"
    },
    "body": {
      "uz": "Bola diqqatni asta-sekin kengaytiradi: avval faqat to'pni ko'radi, keyin to'p va darvozani, so'ng raqibni ham, oxirida sherikni ham. Shuning uchun 6–9 yosh to'rt bosqichga bo'linadi: «To'p» (≈6 yosh) → «To'p + darvoza» (≈7) → «+ raqib» (≈8) → «+ sherik» (≈9). Bosqichni yosh emas, bolaning tayyorgarligi belgilaydi.",
      "ru": "Ребёнок расширяет внимание постепенно: сначала видит только мяч, потом мяч и ворота, затем ещё и соперника, и наконец партнёра. Поэтому 6–9 лет делятся на четыре этапа: «Мяч» (≈6 лет) → «Мяч + ворота» (≈7) → «+ соперник» (≈8) → «+ партнёр» (≈9). Этап определяет не возраст, а подготовленность ребёнка."
    },
    "cues": [
      {
        "uz": "Bola hali ko'rmaydigan narsani talab qilmang: 6 yoshliga pas o'yinini emas, to'p bilan ishlashni bering",
        "ru": "Не требуйте того, чего ребёнок ещё не видит: шестилетнему — не комбинации, а работу с мячом"
      },
      {
        "uz": "Mashqlar bo'limida 6–9 yosh o'yinlari shu bosqichlar tartibida joylashgan",
        "ru": "В разделе упражнений игры 6–9 лет расположены по этим этапам"
      },
      {
        "uz": "Tayyorgarlik past bo'lsa, oldingi bosqich mashqlariga qayting",
        "ru": "При слабой подготовке возвращайтесь к упражнениям предыдущего этапа"
      }
    ]
  },
  {
    "id": "n37",
    "category": "kids",
    "source": "rfs69",
    "title": {
      "uz": "«To'p» bosqichi (≈6 yosh)",
      "ru": "Этап «Мяч» (≈6 лет)"
    },
    "body": {
      "uz": "Bu yoshda bolalar faqat to'pga ega bo'lishni xohlaydi, «to'da» bo'lib uning ortidan yuguradi, chiziqlar, darvoza va sheriklarni sezmaydi. Diqqat juda qisqa, faqat oddiy buyruqlarni tushunadi. Asosiy vazifa: yugurish, sakrash, to'xtash, burilish va to'pni turli usulda olib yurish.",
      "ru": "В этом возрасте дети хотят только владеть мячом, бегают за ним «кучей», не замечают разметки, ворот и партнёров. Внимание очень короткое, понимают только простые команды. Главная задача: бег, прыжки, остановки, повороты и ведение мяча разными способами."
    },
    "cues": [
      {
        "uz": "Har mashqni o'yin yoki musobaqa shaklida o'tkazing",
        "ru": "Проводите каждое упражнение в форме игры или соревнования"
      },
      {
        "uz": "Mashg'ulotni doirada boshlang va tugating, ko'rsating va qisqa gapiring",
        "ru": "Начинайте и заканчивайте занятие в кругу, показывайте и говорите коротко"
      },
      {
        "uz": "Har bolaga to'p bering; pas va jamoa o'yinini talab qilmang",
        "ru": "Дайте мяч каждому; не требуйте пасов и командной игры"
      },
      {
        "uz": "Tamoyil: birga qatnashing, yordam bering, tanqid qilmang",
        "ru": "Принцип: соучаствовать, помогать, не критиковать"
      }
    ]
  },
  {
    "id": "n38",
    "category": "kids",
    "source": "rfs69",
    "title": {
      "uz": "«To'p + darvoza» bosqichi (≈7 yosh)",
      "ru": "Этап «Мяч + ворота» (≈7 лет)"
    },
    "body": {
      "uz": "Bola hali ham faqat o'zi o'ynashni xohlaydi, lekin endi maqsadni tushunadi — gol urish. To'pga yetib, uni tartibsiz urmaydi, balki zarba uchun qulay holat qidiradi. Pas va guruh o'yini hali yo'q. Asosiy yo'nalish — hujumdagi yakka harakatlar: olib yurish, burilish va zarba.",
      "ru": "Ребёнок по-прежнему хочет играть сам, но уже понимает цель — забить гол. Добравшись до мяча, бьёт не куда попало, а ищет удобную позицию для удара. Пасов и групповой игры ещё нет. Главное направление — индивидуальные действия в атаке: ведение, развороты, удар."
    },
    "cues": [
      {
        "uz": "Kattalar futbolidagi mashqlarni ko'chirmang",
        "ru": "Не копируйте упражнения взрослого футбола"
      },
      {
        "uz": "Kam tushuntiring, ko'p ko'rsating",
        "ru": "Минимум объяснений, показ каждого упражнения"
      },
      {
        "uz": "Bir blok ichida mashg'ulotlar xilma-xil bo'lsin, maqsad esa bitta",
        "ru": "Занятия внутри блока разнообразны, а цель одна"
      }
    ]
  },
  {
    "id": "n39",
    "category": "kids",
    "source": "rfs69",
    "title": {
      "uz": "«+ raqib» bosqichi (≈8 yosh)",
      "ru": "Этап «+ соперник» (≈8 лет)"
    },
    "body": {
      "uz": "Bolalar endi sherik va raqibni ajratadi: sherikdan to'p olmaydi, raqib bilan yakkama-yakkaga kiradi, to'pli raqibga yaqinlashib olishga harakat qiladi. Lekin hali guruh bo'lib o'ynamaydi. Murabbiyning asosiy vazifasi — 1×1 da o'tishni va to'p olishni o'rgatish.",
      "ru": "Дети уже различают партнёров и соперников: не отбирают мяч у своих, вступают в единоборства, сближаются с соперником, владеющим мячом. Но групповой игры ещё нет. Главная задача тренера — научить обыгрывать и отбирать мяч в единоборстве 1×1."
    },
    "cues": [
      {
        "uz": "Mashg'ulotda 1×1 o'yinlar ko'p bo'lsin",
        "ru": "Больше игр 1×1 в каждом занятии"
      },
      {
        "uz": "Har mashq haqiqiy o'yinga yaqin bo'lsin: to'p, darvoza, raqib",
        "ru": "Каждое упражнение — ближе к реальной игре: мяч, ворота, соперник"
      },
      {
        "uz": "Endi talab qilish ham mumkin, lekin tanqid qilmasdan",
        "ru": "Теперь можно и требовать, но не критикуя"
      }
    ]
  },
  {
    "id": "n40",
    "category": "kids",
    "source": "rfs69",
    "title": {
      "uz": "«+ sherik» bosqichi (≈9 yosh)",
      "ru": "Этап «+ партнёр» (≈9 лет)"
    },
    "body": {
      "uz": "Bolalar hujumda nafaqat yakka, balki sherik bilan pas o'ynab harakat qiladi, juftlikda o'zaro ishlay oladi, himoyachi, yarim himoyachi va hujumchi vazifasini biladi. Asosiy o'yin shakli — 4×4 (1-2-1): unda «kenglik» va «chuqurlik» tushunchalari o'rgatiladi.",
      "ru": "Дети действуют в атаке не только индивидуально, но и играют в пас с партнёром, умеют взаимодействовать в парах, знают функции защитников, полузащитников и нападающих. Базовая форма игры — 4×4 (1-2-1): в ней изучают понятия «ширина» и «глубина»."
    },
    "cues": [
      {
        "uz": "Texnikani o'yin mashqlari orqali o'rgating",
        "ru": "Учите технику через игровые упражнения"
      },
      {
        "uz": "Oddiydan murakkabga: 1×1 → 2×1 → 2×2 → 4×4",
        "ru": "От простого к сложному: 1×1 → 2×1 → 2×2 → 4×4"
      },
      {
        "uz": "Musobaqa va rag'bat bilan qiziqtiring",
        "ru": "Мотивируйте соревнованием и поощрением"
      }
    ]
  },
  {
    "id": "n41",
    "category": "method",
    "source": "rfs69",
    "title": {
      "uz": "O'rgatish tartibi: texnikadan jamoaga",
      "ru": "Порядок обучения: от техники к команде"
    },
    "body": {
      "uz": "Bosqichlarga mos ravishda o'rgatish shu tartibda boradi: to'p bilan harakat (texnika) → to'psiz harakat (yakka taktika) → guruh bo'lib o'ynash → jamoa bo'lib o'ynash va o'yinni «o'qish». Bolalar futbolidagi eng katta xato — murabbiy jamoa natijasini quvlab, bu tartibni buzishi.",
      "ru": "В соответствии с этапами обучение идёт в таком порядке: действия с мячом (техника) → действия без мяча (индивидуальная тактика) → групповые взаимодействия → командные взаимодействия и «чтение» игры. Главная ошибка детского футбола — тренер гонится за результатом команды и нарушает этот порядок."
    },
    "cues": [
      {
        "uz": "Maqsad — har bir o'yinchining rivoji, kubok emas",
        "ru": "Цель — развитие каждого игрока, а не кубок"
      },
      {
        "uz": "Yangi mavzuni avval texnikadan boshlang",
        "ru": "Новую тему начинайте с техники"
      },
      {
        "uz": "To'psiz harakatni ham o'rgating: joy tanlash, ochilish, masofani qisqartirish",
        "ru": "Учите и действиям без мяча: выбор позиции, открывание, сокращение дистанции"
      }
    ]
  },
  {
    "id": "n42",
    "category": "method",
    "source": "rfs69",
    "title": {
      "uz": "6–9 yosh: mashg'ulot parametrlari",
      "ru": "6–9 лет: параметры занятий"
    },
    "body": {
      "uz": "«To'p»: haftada 2 mashg'ulot + o'yin, 45–60 daqiqa, 3-raqamli to'p, kichik darvozalar, 1×1–3×3, kamida 15 daqiqa o'yin. «+ darvoza»: 2–3 + o'yin, 60–75 daqiqa, 3–4-raqamli to'p, darvoza 3×2 m gacha, kamida 20 daqiqa o'yin. «+ raqib»: 3 + o'yin, 75–90 daqiqa, 4-raqamli to'p, darvoza 5×2 m gacha, 4×4 + darvozabon gacha, kamida 25 daqiqa. «+ sherik»: 3 + o'yin, 90 daqiqa, kamida 30 daqiqa o'yin, asosiy shakl 4×4.",
      "ru": "«Мяч»: 2 тренировки в неделю + игра, 45–60 мин, мяч №3, малые ворота, 1×1–3×3, не менее 15 мин игры. «+ ворота»: 2–3 + игра, 60–75 мин, мяч №3–4, ворота до 3×2 м, не менее 20 мин игры. «+ соперник»: 3 + игра, 75–90 мин, мяч №4, ворота до 5×2 м, до 4×4 + вратарь, не менее 25 мин. «+ партнёр»: 3 + игра, 90 мин, не менее 30 мин игры, базовая форма 4×4."
    },
    "cues": [
      {
        "uz": "Har mashg'ulotda erkin o'yin vaqti bo'lsin",
        "ru": "В каждом занятии обязательно время свободной игры"
      },
      {
        "uz": "Kichik maydon va kam o'yinchi — har kimga ko'proq to'p",
        "ru": "Малое поле и мало игроков — больше мяча каждому"
      },
      {
        "uz": "Seriya orasidagi dam: to'liq tiklanguncha, 2 daqiqagacha",
        "ru": "Отдых между сериями — до восстановления, до 2 минут"
      }
    ]
  },
  {
    "id": "n43",
    "category": "method",
    "source": "adidas1014",
    "title": {
      "uz": "Mashq chiqmayaptimi? Soddalashtiring",
      "ru": "Упражнение «не идёт»? Упростите"
    },
    "body": {
      "uz": "Avval sababni toping: texnika, taktika yoki jismoniy tayyorgarlik yetmayaptimi. Keyin bitta parametrni o'zgartiring. Raqib kam — vaqt ko'p, oson. Sherik kam — tanlov kam, taktika oddiy. Maydon katta — qaror uchun vaqt ko'p, lekin chidamlilik ko'proq kerak; kichik — tezroq o'ylash kerak. Darvoza katta — zarba osonroq; darvozalar ko'p — tanlov qiyinlashadi. Bir nechta to'p — sur'at va hissiyot oshadi, qarorlar esa oldindan belgilangan.",
      "ru": "Сначала найдите причину: не хватает техники, тактики или физической подготовки. Затем меняйте один параметр. Меньше соперников — больше времени, проще. Меньше партнёров — меньше вариантов, тактика проще. Больше поле — больше времени на решение, но выше требования к выносливости; меньше — решать надо быстрее. Большие ворота — забить проще; больше ворот — сложнее выбор. Несколько мячей — выше темп и эмоции, а решения заранее заданы."
    },
    "cues": [
      {
        "uz": "Soddalashtirganda ham to'p, darvoza, raqib va sherik qolsin",
        "ru": "Даже упрощая, сохраняйте мяч, ворота, соперника и партнёра"
      },
      {
        "uz": "To'psiz yugurishda puls taxminan 15% past — jismoniy ish uchun qulay",
        "ru": "Без мяча пульс примерно на 15% ниже — удобно для физической работы"
      },
      {
        "uz": "Bir vaqtda faqat bitta narsani o'zgartiring",
        "ru": "Меняйте только одно условие за раз"
      }
    ]
  },
  {
    "id": "n44",
    "category": "method",
    "source": "adidas1014",
    "title": {
      "uz": "Haqiqiy o'yin vaziyati: to'rt element",
      "ru": "Реальная игровая ситуация: четыре элемента"
    },
    "body": {
      "uz": "O'yin vaziyati faqat to'p, darvoza, raqib va sherik birga bo'lganda haqiqiy bo'ladi. Bittasi yo'q bo'lsa, mashq o'yin emas — bunday mashqlar ham kerak, lekin asosiy o'rganish o'yin orqali. O'yinchining diqqati ham aynan shu tartibda kengayadi. Guruhni rasmiy yosh emas, tayyorgarlik darajasi belgilaydi.",
      "ru": "Игровая ситуация реальна только тогда, когда одновременно есть мяч, ворота, соперник и партнёр. Без одного элемента упражнение неигровое — такие тоже нужны, но основное обучение идёт через игру. Внимание игрока расширяется именно в этом порядке. Группу определяет не формальный возраст, а уровень подготовленности."
    },
    "cues": [
      {
        "uz": "Mashq tanlaganda to'rt elementni tekshiring",
        "ru": "Выбирая упражнение, проверьте четыре элемента"
      },
      {
        "uz": "Rejada har yo'nalishdan kamida bitta vazifa: texnika, hujum, himoya, jismoniy",
        "ru": "В плане минимум одна задача из каждого направления: техника, атака, оборона, физика"
      },
      {
        "uz": "Murabbiy jamoani emas, o'yinchini tayyorlaydi",
        "ru": "Тренер готовит не команду, а игрока"
      }
    ]
  },
  {
    "id": "n45",
    "category": "kids",
    "source": "adidas1014",
    "title": {
      "uz": "10–11 yosh: ustuvor vazifalar",
      "ru": "10–11 лет: приоритеты"
    },
    "body": {
      "uz": "Murakkab texnik usullar (bog'lamalar, fintlar) va maydonda joylashish, mo'ljal olishni o'rganish. Mashqlarning ko'pchiligi to'p bilan, kichik tarkibdagi o'yinlar. Taktik asos: hujumda «keng va chuqur», himoyada «tor va zich». Jismoniy: umumiy chidamlilik, epchillik, start tezligi, egiluvchanlik.",
      "ru": "Освоение сложных технических приёмов (связки, финты), распределение и ориентирование на поле. Максимум упражнений с мячом, игры в малых составах. Тактическая база: «широко и глубоко» в атаке, «узко и компактно» в обороне. Физика: общая выносливость, ловкость, стартовая скорость, гибкость."
    },
    "cues": [
      {
        "uz": "Talab qiling va yordam bering — o'yinchining xarakteriga qarab",
        "ru": "Требуйте и помогайте — в зависимости от характера игрока"
      },
      {
        "uz": "Yutishni ham, yutqazishni ham o'rgating",
        "ru": "Учите выигрывать и учите проигрывать"
      },
      {
        "uz": "Ikkala oyoq bilan ishlashga e'tibor",
        "ru": "Упор на работу двумя ногами"
      }
    ]
  },
  {
    "id": "n46",
    "category": "kids",
    "source": "adidas1014",
    "title": {
      "uz": "12 yosh: ustuvor vazifalar",
      "ru": "12 лет: приоритеты"
    },
    "body": {
      "uz": "Harakat ko'nikmalari, aniqlik va axborotni tez qayta ishlash. Taktika: o'yin vaziyatini oldindan ko'rish («o'qish»), kichik guruhlarda o'zaro harakat, pozitsiyalar bilan tanishish. «Futbol maktabi» (olib yurish, pas, qabul, zarba) muntazam takrorlanadi va turli vaziyatlarda qo'llanadi.",
      "ru": "Двигательные навыки, точность и скорость обработки информации. Тактика: прогнозирование («чтение») игровой ситуации, взаимодействия в малых группах, знакомство с игрой по амплуа. «Школа футбола» (ведение, пас, приём, удар) отрабатывается систематически и применяется в разных ситуациях."
    },
    "cues": [
      {
        "uz": "O'yindan zavqni saqlang va oshiring",
        "ru": "Поддерживайте и развивайте удовольствие от игры"
      },
      {
        "uz": "Tashabbus, natijaga intilish va irodani rag'batlantiring",
        "ru": "Поощряйте инициативу, ориентацию на результат и волю"
      },
      {
        "uz": "Standart holatlar: darvozabondan hujum boshlash, autlar",
        "ru": "Стандарты: начало атаки от вратаря, ауты"
      }
    ]
  },
  {
    "id": "n47",
    "category": "game",
    "source": "adidas1014",
    "title": {
      "uz": "13–14 yosh: chiziqlar va tizim",
      "ru": "13–14 лет: линии и система"
    },
    "body": {
      "uz": "Texnika yuqori tezlikda va raqib bosimi ostida qo'llanadi. 13 yoshda — chiziqlar bo'yicha hujum va himoyada o'zaro harakat, 1-4-3-3 bilan tanishish, o'z pozitsiyasini qidirish. 14 yoshda — pozitsiyani aniqlash, 1-4-3-3 bo'yicha o'ynash, 1-4-4-2 tamoyillarini tushunish, bosimdan chiqish va to'p yo'qotilgan zonada bosim.",
      "ru": "Техника применяется на высокой скорости и под давлением соперника. В 13 лет — взаимодействия в линиях в атаке и обороне, знакомство с 1-4-3-3, поиск амплуа. В 14 лет — определение амплуа, игра по схеме 1-4-3-3, понимание принципов 1-4-4-2, выход из-под прессинга и прессинг в зоне потери."
    },
    "cues": [
      {
        "uz": "Barcha texnik-taktik ko'nikmalar faqat haqiqiy o'yin vaziyatida rivojlanadi",
        "ru": "Все технико-тактические умения развиваются только через реальную игровую ситуацию"
      },
      {
        "uz": "O'yinchining o'zi va jamoa uchun javobgarligini rag'batlantiring",
        "ru": "Поощряйте личную ответственность за себя и за команду"
      },
      {
        "uz": "To'pni olgach birinchi pas: oldinga yoki to'pni saqlash",
        "ru": "Первый пас после отбора: на обострение или на сохранение"
      }
    ]
  },
  {
    "id": "n48",
    "category": "method",
    "source": "adidas1517",
    "title": {
      "uz": "15–17 yosh: asosiy qismni qanday rejalash",
      "ru": "15–17 лет: как планировать основную часть"
    },
    "body": {
      "uz": "Avval blokning asosiy vazifasiga bag'ishlangan asosiy o'yin mashqi tanlanadi (iloji bo'lsa, 11×11). Keyin undan soddalashtirilgan 1–2 ta yetaklovchi mashq tuziladi: o'yinchilar soni, maydon o'lchami, darvozalar soni yoki kattaligi o'zgartiriladi. Asosiy qismda 4 tadan ko'p mashq bo'lmaydi.",
      "ru": "Сначала выбирается основное игровое упражнение под главную задачу блока (по возможности 11×11). Затем на его основе строятся 1–2 подводящих упражнения за счёт упрощения: число игроков, размер поля, размер и число ворот. В основной части — не больше 4 упражнений."
    },
    "cues": [
      {
        "uz": "Har mashqda: to'p, darvoza (maqsad), raqib, sherik va yo'nalish",
        "ru": "В каждом упражнении: мяч, ворота (цель), соперник, партнёр и направление"
      },
      {
        "uz": "Ixtisoslashgan o'yin mashqlari umumiy mashqlardan ustun",
        "ru": "Игровые специализированные упражнения важнее неспециализированных"
      },
      {
        "uz": "Futbol tuzilishi: hujum, himoya va o'tish — bloklar shunga qurilgan",
        "ru": "Структура футбола: атака, оборона и переход — по ней построены блоки"
      }
    ]
  },
  {
    "id": "n49",
    "category": "game",
    "source": "adidas1517",
    "title": {
      "uz": "15–17 yosh: pozitsiya va jamoa",
      "ru": "15–17 лет: позиция и команда"
    },
    "body": {
      "uz": "15 yoshda o'yinchi o'z pozitsiyasini aniqlaydi va unda o'ynashni o'rganadi; ikki chiziq bilan guruh bo'lib ishlash (6×4 dan 8×8 gacha). 16–17 yoshda pozitsiyadagi o'yin chuqurlashadi, mashg'ulot individual bo'ladi, uch chiziq bilan jamoa bo'lib ishlash (8×8 dan 11×11 gacha). 11×11 o'yin ham mashg'ulot mashqi sifatida ishlatiladi.",
      "ru": "В 15 лет игрок определяет амплуа и учится играть на позиции; групповые взаимодействия по двум линиям (от 6×4 до 8×8). В 16–17 лет — углублённая игра на позиции, индивидуализация тренировки, командные взаимодействия тремя линиями (от 8×8 до 11×11). Матч 11×11 используется и как тренировочное упражнение."
    },
    "cues": [
      {
        "uz": "Pozitsion o'yinlar: 3×2, 4×3, 5×4, 6×5, 8×6",
        "ru": "Позиционные игры: 3×2, 4×3, 5×4, 6×5, 8×6"
      },
      {
        "uz": "Har pozitsiyaga qisqa taktik ko'rsatmalar bering",
        "ru": "Давайте краткие тактические указания для каждой позиции"
      },
      {
        "uz": "O'yindan zavqni saqlang — 17 yoshda ham",
        "ru": "Сохраняйте удовольствие от игры — и в 17 лет"
      }
    ]
  },
  {
    "id": "n50",
    "category": "method",
    "source": "ssg100",
    "title": {
      "uz": "Kichik tarkibli o'yinni qanday boshqarish kerak",
      "ru": "Как управлять игрой малыми составами"
    },
    "body": {
      "uz": "Murabbiyning uch richagi bor. Moslash — o'yinni 11×11 dagi aniq vaziyat bilan bog'lash. Cheklash — teginishlar, zonalar, orqaga pas taqiqi. Rag'batlantirish — kerakli harakat uchun qo'shimcha ochko (devor pasdan keyingi gol 2, raqib yarmida to'p olib gol 2). Maydon o'lchami ham richag: katta maydon — ko'proq olib yurish, kichik — ko'proq kombinatsiya va tez qaror.",
      "ru": "У тренера три рычага. Соотнести — связать игру с конкретной ситуацией 11×11. Ограничить — касания, зоны, запрет передачи назад. Наградить — дополнительные очки за нужное действие (гол после стенки — 2, отбор на чужой половине и гол — 2). Размер поля — тоже рычаг: большое поле — больше ведения, маленькое — больше комбинаций и быстрых решений."
    },
    "cues": [
      {
        "uz": "Bitta o'yinda bitta asosiy shart — o'yinchilar chalkashmasin",
        "ru": "Одно главное условие на игру — чтобы игроки не путались"
      },
      {
        "uz": "Shartni olib tashlab, o'yinchilar o'rganganini erkin o'yinda tekshiring",
        "ru": "Снимите условие и проверьте выученное в свободной игре"
      },
      {
        "uz": "«O'yin – mashq – o'yin»: avval o'yin, keyin muammoni mashqda, yana o'yin",
        "ru": "«Игра – упражнение – игра»: сначала игра, затем проблема в упражнении, снова игра"
      },
      {
        "uz": "Javobni aytmang — savol bering: «Qanday qilib tezroq o'tkazish mumkin edi?»",
        "ru": "Не давайте ответ — задавайте вопрос: «Как можно было перевести быстрее?»"
      }
    ]
  },
  {
    "id": "n51",
    "category": "game",
    "source": "ssg100",
    "title": {
      "uz": "Yordam va chiziqni yorish: «4 ta yordam» va «tepadan, aylanib, orasidan»",
      "ru": "Поддержка и вскрытие линии: «4 вида поддержки» и «над, вокруг, насквозь»"
    },
    "body": {
      "uz": "To'p egasiga to'rt xil yordam beriladi: orqadan (xavfsiz orqaga pas), yonidan, raqiblar oralig'idan va uzoqdan (raqibni cho'zish uchun). Himoya chizig'ini uch yo'l bilan yorish mumkin: tepadan (oshirma), aylanib (qanot orqali) yoki orasidan (yoruvchi pas). Yaxshi jamoa vaziyatga qarab shu uchtasidan birini tanlaydi.",
      "ru": "Владельцу мяча помогают четырьмя способами: сзади (надёжный пас назад), рядом, между соперниками и вдали (чтобы растянуть соперника). Линию обороны вскрывают тремя путями: над (навес), вокруг (через фланг) или насквозь (проникающий пас). Хорошая команда выбирает один из трёх по ситуации."
    },
    "cues": [
      {
        "uz": "Mashqlarda o'yinchidan so'rang: «Hozir qaysi yordam kerak edi?»",
        "ru": "Спрашивайте игрока: «Какая поддержка была нужна сейчас?»"
      },
      {
        "uz": "Zich himoyaga qarshi — aylanib, keng himoyaga qarshi — orasidan",
        "ru": "Против плотной обороны — вокруг, против растянутой — насквозь"
      },
      {
        "uz": "Pozitsion o'yinlar (4×4+3) bu tushunchalarni yaxshi o'rgatadi",
        "ru": "Позиционные игры (4×4+3) хорошо учат этим понятиям"
      }
    ]
  },
  {
    "id": "n52",
    "category": "kids",
    "source": "noi1217",
    "title": {
      "uz": "O'yinchi rivojlanish modeli: yoshga qarab",
      "ru": "Модель развития игрока по возрасту"
    },
    "body": {
      "uz": "5–8 yosh — asos: bazaviy harakatlar, «men va to'pim», o'yin — eng yaxshi murabbiy. 9–13 yosh — «o'rganish uchun mashq qilamiz»: texnik ko'nikmalar, kichik o'yinlar 1×1 dan 8×8 gacha, individual taktika. 14–17 yosh — «musobaqa uchun mashq qilamiz»: o'rganilgan texnika ko'nikmaga aylanadi, jamoaviy taktika 8×8 dan 11×11 gacha. 18–21 yosh — «g'alaba uchun mashq qilamiz».",
      "ru": "5–8 лет — фундамент: базовые движения, «я и мой мяч», игра — лучший тренер. 9–13 лет — «тренируемся, чтобы научиться»: технические навыки, игры малыми составами от 1×1 до 8×8, индивидуальная тактика. 14–17 лет — «тренируемся, чтобы соревноваться»: выученная техника становится навыком, командная тактика от 8×8 до 11×11. 18–21 — «тренируемся, чтобы выигрывать»."
    },
    "cues": [
      {
        "uz": "14–17 yoshda texnika: oshirma, yakunlash, birinchi teginish, bosh bilan o'yin, 1×1",
        "ru": "В 14–17 техника: подачи, завершение, первое касание, игра головой, 1×1"
      },
      {
        "uz": "Taktika: himoya, bo'shliq yaratish, o'yinni qurish, imkoniyat yaratish, tez hujum",
        "ru": "Тактика: оборона, создание пространства, построение игры, создание моментов, быстрая атака"
      },
      {
        "uz": "Murabbiyning roli o'zgaradi: 9–13 da qiziqtiradi va rag'batlantiradi, 14–17 da talab qo'yadi",
        "ru": "Роль тренера меняется: в 9–13 вовлекает и мотивирует, в 14–17 предъявляет требования"
      }
    ]
  },
  {
    "id": "n53",
    "category": "kids",
    "source": "noi1217",
    "title": {
      "uz": "12–13, 14–15 va 16–17 yoshdagi asosiy vazifalar",
      "ru": "Главные задачи в 12–13, 14–15 и 16–17 лет"
    },
    "body": {
      "uz": "12–13 yosh: koordinatsiya va nerv-mushak aloqasi rivojlanadi; ijodiy muhit, o'yindan zavq; bazaviy texnikani o'zlashtirish, texnik-taktik ko'nikmalarni shakllantirish. 14–15 yosh: mushak massasi va tayanch-harakat apparati o'sadi, aerob sifatlar; yutish va yutqazishni o'rganish, do'stona muhit; texnik-taktik ko'nikmalarni rivojlantirish. 16–17 yosh: barqaror yuqori jismoniy tayyorgarlik; liderlik, jamoa muvaffaqiyatiga hissa, o'zini boshqarish; o'yinning yuqori talablariga moslashish.",
      "ru": "12–13 лет: развитие координации и нервно-мышечной связи; креативная атмосфера, радость игры; усвоение базовой техники, формирование технико-тактических навыков. 14–15 лет: рост мышечной массы и опорно-двигательного аппарата, аэробные качества; умение выигрывать и проигрывать, доброжелательная атмосфера; развитие технико-тактических навыков. 16–17 лет: высокая стабильная физическая подготовка; лидерство, вклад в успех команды, самоконтроль; адаптация к повышенным требованиям игры."
    },
    "cues": [
      {
        "uz": "14–15 yosh — pozitsiyaga ixtisoslashish haqida o'ylash vaqti",
        "ru": "14–15 лет — время задуматься о специализации на позиции"
      },
      {
        "uz": "Mashq qiyinligi yosh va qobiliyatga mos bo'lsin, oddiydan murakkabga",
        "ru": "Сложность упражнений — по возрасту и способностям, от простого к сложному"
      },
      {
        "uz": "Xavfsizlik: jihoz va metodikani yoshga moslang",
        "ru": "Безопасность: адаптируйте инвентарь и методику к возрасту"
      }
    ]
  },
  {
    "id": "n54",
    "category": "method",
    "source": "noi1217",
    "title": {
      "uz": "Mashg'ulot tuzilishi va qoidalari",
      "ru": "Структура и правила тренировочного занятия"
    },
    "body": {
      "uz": "Tayyorlov qismi umumiy vaqtning 10–20% i (razminka 10–15 daqiqa): diqqatni yig'ish, organizmni qizdirish va asosiy qismga sozlash. Asosiy qism 70–80%: texnika va taktikani maxsus mashqlarda o'rganish, keyin ikki tomonlama o'yinda mustahkamlash. Yakuniy qism 5–10%: tiklanish, puls 130 dan oshmasin, mashg'ulot yakunini muhokama qilish.",
      "ru": "Подготовительная часть — 10–20% времени (разминка 10–15 минут): собрать внимание, разогреть организм и настроить на основную часть. Основная часть — 70–80%: изучение техники и тактики в специальных упражнениях, затем закрепление в двусторонней игре. Заключительная — 5–10%: восстановление, пульс не выше 130, подведение итогов."
    },
    "cues": [
      {
        "uz": "Bir mashg'ulotda 3 tadan ortiq vazifa qo'ymang",
        "ru": "Не ставьте больше 3 задач на занятие"
      },
      {
        "uz": "O'rgatish birinchi daqiqadan boshlanadi, shablonlardan qoching",
        "ru": "Обучение — с первой минуты, избегайте шаблонов"
      },
      {
        "uz": "Razminka mazmuni asosiy qism bilan bog'liq bo'lsin",
        "ru": "Содержание разминки связано с основной частью"
      },
      {
        "uz": "Og'ir asosiy qismdan keyin yakunda harakatli o'yin bermang",
        "ru": "После тяжёлой основной части не давайте подвижных игр в конце"
      }
    ]
  },
  {
    "id": "n55",
    "category": "physical",
    "source": "noi1217",
    "title": {
      "uz": "15 yoshgacha: haftalik yuklama (mikrosikl)",
      "ru": "До 15 лет: недельная нагрузка (микроцикл)"
    },
    "body": {
      "uz": "Shanba o'yin bo'lsa: dushanba — past intensivlik, faol tiklanish; seshanba — o'rta, tezlik-kuch ishi (qisqa va o'rta intensiv bo'laklar, yetarli dam); chorshanba — yuqori, chidamlilik, o'yin intensivligida uzun bo'laklar; payshanba — o'rta, tezlik (qisqa keskin harakatlar); juma — past, qisqa sprintlar va oyoq tezligi, o'yinga faollashtirish; shanba — o'yin; yakshanba — dam.",
      "ru": "При игре в субботу: понедельник — низкая интенсивность, активное восстановление; вторник — средняя, скоростно-силовая работа (короткие и средние интенсивные отрезки с достаточным отдыхом); среда — высокая, выносливость, продолжительные отрезки с игровой интенсивностью; четверг — средняя, скорость (короткие резкие действия); пятница — низкая, короткие спринты и быстрые ноги, активация к игре; суббота — игра; воскресенье — выходной."
    },
    "cues": [
      {
        "uz": "Eng og'ir kun — o'yindan 3 kun oldin",
        "ru": "Самый тяжёлый день — за 3 дня до игры"
      },
      {
        "uz": "O'yindan oldingi kun qisqa va tez, charchatmasdan",
        "ru": "Накануне игры — коротко и быстро, без утомления"
      },
      {
        "uz": "Jismoniy ishni to'p bilan, o'yin shaklida bering",
        "ru": "Физическую работу давайте с мячом, в игровой форме"
      }
    ]
  },
  {
    "id": "n56",
    "category": "physical",
    "source": "noi1217",
    "title": {
      "uz": "14–17 yosh: jismoniy tayyorgarlik ustuvorliklari",
      "ru": "14–17 лет: приоритеты физической подготовки"
    },
    "body": {
      "uz": "Bu yoshda tezkorlik, muvozanat, kuch, sakrash mashqlari, tana stabilizatsiyasi va to'p bilan aerob ish rivojlantiriladi. Ustuvorlik — avval texnik rivojlanish, keyin jismoniy. Jarohatning oldini olish mashg'ulotlari majburiy qismga aylanadi. 9–13 yoshda esa asosan o'z vazni bilan ish, yugurish texnikasi, ritm va «tez oyoqlar».",
      "ru": "В этом возрасте развивают быстроту, баланс, силу, прыжковые упражнения, стабилизацию и аэробную работу с мячом. Приоритет — сначала техническое развитие, потом физическое. Профилактика травм становится обязательной частью. В 9–13 лет — в основном собственный вес, техника бега, ритм и «быстрые ноги»."
    },
    "cues": [
      {
        "uz": "Kuch ishini o'z vazni bilan boshlang, texnikani to'g'ri qo'ying",
        "ru": "Начинайте силовую работу с собственного веса, ставьте технику"
      },
      {
        "uz": "Har mashg'ulotda 10 daqiqa jarohat profilaktikasi",
        "ru": "10 минут профилактики травм на каждом занятии"
      },
      {
        "uz": "O'sish davrida yuklamani individual kuzating",
        "ru": "В период роста следите за нагрузкой индивидуально"
      }
    ]
  },
  {
    "id": "n57",
    "category": "game",
    "source": "noi1217",
    "title": {
      "uz": "Hujumga yo'naltirilgan o'yin uslubi",
      "ru": "Стиль игры, ориентированный на атаку"
    },
    "body": {
      "uz": "O'yin darvozadan, to'pga egalik bilan quriladi, darvozabon hujumda faol qatnashadi. Qisqa va o'rta paslar, o'rtada sabr bilan egalik, hujum yo'nalishi va ritmini o'zgartirish, yakunlashda chaqqon harakat. Har joyda uchburchaklar va son ustunligi, o'yinchilar orasida optimal masofa, hujumda siniq chiziqlar (W) — sheriklar bir-birini takrorlamasin. Himoya ham hujumga tayyorgarlik sifatida ko'riladi.",
      "ru": "Атака строится от своих ворот на владении, вратарь активно участвует. Короткие и средние передачи, терпеливое владение в центре, смена направления и ритма, молниеносные действия в завершении. Треугольники и численное преимущество на всех участках, оптимальные расстояния между игроками, ломаные линии в атаке (W) — партнёры не дублируют друг друга. Оборона рассматривается как подготовка к атаке."
    },
    "cues": [
      {
        "uz": "Uslub tizimdan muhim: 1-4-3-3 yoki 1-4-2-3-1 faqat boshlang'ich joylashuv",
        "ru": "Стиль важнее системы: 1-4-3-3 или 1-4-2-3-1 — лишь стартовая расстановка"
      },
      {
        "uz": "Oddiy vaziyatlardagi to'psiz harakatni ko'rsating: ochilish, yugurish, joy tanlash",
        "ru": "Показывайте действия без мяча в простых ситуациях: открывание, рывки, выбор позиции"
      },
      {
        "uz": "Vositalar: pas va qabul, ochilish, dribling, bir teginish, uchinchiga pas, aylanib o'tish, rotatsiya",
        "ru": "Средства: пас и приём, открывания, дриблинг, одно касание, пас на третьего, забегание, ротация"
      }
    ]
  },
  {
    "id": "n58",
    "category": "kids",
    "source": "noi1217",
    "title": {
      "uz": "Pozitsiya bo'yicha o'yinchi profili: 13 va 17 yosh",
      "ru": "Профиль игрока по позициям: до 13 и до 17 лет"
    },
    "body": {
      "uz": "13 yoshgacha hamma pozitsiyada asos bir xil: birinchi teginish, pas, to'g'ri pozitsiya, 1×1, koordinatsiya; chetki himoyachi hujumni qo'llaydi, tayanch yarim himoyachi burilish va hujum yo'nalishini o'zgartirishni o'rganadi. 17 yoshgacha talab oshadi: chetki himoyachi — sifatli oshirma, kenglik yaratish, bosim ostida xotirjamlik; markaziy himoyachi — bosh bilan o'yin, tez va ishonchli pas, o'yinni o'qish, liderlik; tayanch — tor joyda burilish, 360° ko'rish, o'yinni bog'lash; hujumkor yarim himoyachi — yuqori tezlikda kombinatsiya.",
      "ru": "До 13 лет база одинакова для всех позиций: первое касание, передача, правильная позиция, 1×1, координация; крайний защитник поддерживает атаку, опорный учится разворотам и смене направления атаки. До 17 лет требования растут: крайний — качественные подачи, создание ширины, хладнокровие под прессингом; центральный — игра головой, быстрый надёжный пас, чтение игры, лидерство; опорный — развороты в ограниченном пространстве, обзор 360°, связь игры; атакующий — комбинации на высокой скорости."
    },
    "cues": [
      {
        "uz": "Profilni o'yinchi bilan birga muhokama qiling",
        "ru": "Обсуждайте профиль вместе с игроком"
      },
      {
        "uz": "Yarim yilda bir marta texnik va fitnes testlari",
        "ru": "Технические и фитнес-тесты раз в полгода"
      },
      {
        "uz": "Ruhiyat: 13 gacha zavq va qiziqish, 17 gacha maqsad, ishonch, stressni boshqarish",
        "ru": "Психология: до 13 — удовольствие и интерес, до 17 — цели, уверенность, управление стрессом"
      }
    ]
  },
  {
    "id": "n59",
    "category": "method",
    "source": "fcb",
    "title": {
      "uz": "«Takrorsiz takror»: o'yinga o'xshash mashq",
      "ru": "«Повторение без повторения»: упражнение, похожее на игру"
    },
    "body": {
      "uz": "Barça metodikasida o'yinchi murakkab, chiziqli bo'lmagan tizim sifatida ko'riladi: u doim o'zgaruvchan muhitda qaror qabul qiladi. Shuning uchun bir harakatni yuz marta bir xil sharoitda takrorlash o'rniga, vaziyat har gal biroz o'zgaradigan mashqlar beriladi. Texnika va taktika alohida emas, birga rivojlanadi; mashq qabul qilish va harakat o'rtasidagi aloqani saqlashi kerak (raqib, sherik, darvoza bo'lsin).",
      "ru": "В методике «Барсы» игрок — сложная нелинейная система: он постоянно принимает решения в меняющейся среде. Поэтому вместо сотни одинаковых повторений даются упражнения, где ситуация каждый раз немного меняется. Техника и тактика развиваются вместе, а не отдельно; упражнение должно сохранять связь восприятия и действия (соперник, партнёр, ворота)."
    },
    "cues": [
      {
        "uz": "Mashqga o'zgaruvchanlik qo'shing: maydon, son, teginish, yo'nalish",
        "ru": "Добавляйте вариативность: поле, численность, касания, направление"
      },
      {
        "uz": "Ko'proq yuklama har doim yaxshi emas — sifat muhim",
        "ru": "Больше нагрузки — не всегда лучше, важно качество"
      },
      {
        "uz": "Zarbani ham raqib va qaror bilan mashq qiling",
        "ru": "Удар тоже тренируйте с соперником и выбором решения"
      }
    ]
  },
  {
    "id": "n60",
    "category": "method",
    "source": "fcb",
    "title": {
      "uz": "Murabbiy qanday gapirishi kerak",
      "ru": "Как тренеру давать указания"
    },
    "body": {
      "uz": "Ko'rsatma qisqa, aniq va o'yinchi uchun foydali bo'lishi kerak. Har bir harakatni aytib turish o'yinchini murabbiyga qaram qiladi — o'yinda esa hammasi oldindan aytib bo'lmaydigan. Juda batafsil texnik ko'rsatmalar (oyoq burchagi va h.k.) diqqatni vaziyatdan o'z harakatiga buradi va qaror sifatini pasaytiradi. Yechimni aytmasdan, uni topish mumkin bo'lgan vaziyat yarating; ijobiy rag'batni ko'proq ishlating.",
      "ru": "Указание должно быть кратким, точным и полезным для игрока. Подсказывать каждое действие — значит делать игрока зависимым, а в игре всё непредсказуемо. Слишком детальные технические указания (угол стопы и т. п.) переключают внимание с ситуации на собственное движение и ухудшают решения. Не давайте готовое решение — создайте ситуацию, где его можно найти; чаще используйте положительное подкрепление."
    },
    "cues": [
      {
        "uz": "«Yaxshi gap qisqa bo'lsa, ikki barobar yaxshi»",
        "ru": "«Хорошее, если кратко, — вдвойне хорошее»"
      },
      {
        "uz": "Ba'zan aralashmaslik — eng yaxshi ko'rsatma",
        "ru": "Иногда невмешательство — лучшее указание"
      },
      {
        "uz": "Imo-ishora, ovoz ohangi ham xabar beradi",
        "ru": "Жесты и тон голоса — тоже сообщение"
      }
    ]
  },
  {
    "id": "n61",
    "category": "kids",
    "source": "fcb",
    "title": {
      "uz": "O'yinchining 8 ta tuzilmasi va erta ixtisoslashmaslik",
      "ru": "Восемь структур игрока и отказ от ранней специализации"
    },
    "body": {
      "uz": "Barça o'yinchini 8 tuzilma birligi deb ko'radi: bioenergetik (energiya, ovqat, dam), kondision (kuch, tezlik, chidamlilik), koordinatsion (texnika), kognitiv (o'yinni tushunish), ijtimoiy-affektiv (jamoadagi munosabat), emotsional-irodaviy (istak, motivatsiya), kreativ-ekspressiv (yangi yechimlar) va psixik (kim bo'lmoqchiman?). Ular alohida emas, birga rivojlanadi. O'yinchi bitta pozitsiyaga erta bog'lanmasligi kerak: o'yinni tushunish uchun turli pozitsiyalarda o'ynab ko'rsin.",
      "ru": "«Барса» видит игрока как единство 8 структур: биоэнергетическая (энергия, питание, отдых), кондиционная (сила, скорость, выносливость), координационная (техника), когнитивная (понимание игры), социально-аффективная (отношения в команде), эмоционально-волевая (желание, мотивация), креативно-выразительная (новые решения) и психическая (кем я хочу быть?). Они развиваются вместе, а не по отдельности. Игрок не должен рано закрепляться на одной позиции: чтобы понимать игру, пусть играет на разных."
    },
    "cues": [
      {
        "uz": "Mashg'ulotdan keyin o'zingizga savol bering: bugun qaysi tuzilmalar ishladi?",
        "ru": "После занятия спросите себя: какие структуры работали сегодня?"
      },
      {
        "uz": "O'yinchi o'zini jamoada hurmat qilingan his qilsin",
        "ru": "Игрок должен чувствовать уважение в группе"
      },
      {
        "uz": "Yoshlarni turli pozitsiyalarda sinab ko'ring",
        "ru": "Пробуйте юных игроков на разных позициях"
      }
    ]
  },
  {
    "id": "n62",
    "category": "kids",
    "source": "fcb",
    "title": {
      "uz": "Barça bosqichlari va o'yinchi kartasi",
      "ru": "Этапы «Барсы» и карта игрока"
    },
    "body": {
      "uz": "Tayyorlov bosqichlari: 7–9 yosh — boshlang'ich (1), 10–11 yosh — boshlang'ich (2), 12–14 yosh — maxsus tayyorgarlik, 15–17 yosh — ixtisoslashuv, 18 yoshdan — natija bosqichi. Har o'yinchiga individual karta yuritiladi: 1) hozirgi kuchli tomonlari — ularni yanada oshirish; 2) o'zgartirish kerak bo'lgan kamchiliklar; 3) zarur bo'lsa, xulq-atvor bo'yicha izohlar. Karta o'yinchini modelga emas, o'zining o'tgan holatiga solishtiradi.",
      "ru": "Этапы подготовки: 7–9 лет — начальный (1), 10–11 — начальный (2), 12–14 — специальная подготовка, 15–17 — специализация, с 18 — этап результата. На каждого игрока ведётся индивидуальная карта: 1) сильные стороны сейчас — их усиливать; 2) недостатки, которые нужно изменить; 3) при необходимости — комментарии о поведении. Карта сравнивает игрока не с моделью, а с ним самим в прошлом."
    },
    "cues": [
      {
        "uz": "Kartani har 2–3 oyda yangilang va o'yinchi bilan muhokama qiling",
        "ru": "Обновляйте карту раз в 2–3 месяца и обсуждайте с игроком"
      },
      {
        "uz": "Avval kuchli tomondan boshlang — iste'dodni yo'qotmang",
        "ru": "Начинайте с сильных сторон — не теряйте талант"
      },
      {
        "uz": "Jamoa ichida o'yinchi iste'dodini saqlab integratsiya qiling",
        "ru": "Встраивайте игрока в команду, сохраняя его талант"
      }
    ]
  },
  {
    "id": "n63",
    "category": "game",
    "source": "fcb",
    "title": {
      "uz": "«O'yla, o'yla, o'yla»: o'yinni tushunish",
      "ru": "«Думай, думай, думай»: понимание игры"
    },
    "body": {
      "uz": "Xavi aytganidek, Barçada birinchi navbatda o'ylashni o'rgatishadi. Kognitiv jarayon uch bosqichdan iborat: axborotni olish (qarash, skanerlash), uni qayta ishlash (qaror) va joylashish (to'g'ri vaqtda, to'g'ri joyda harakat). Murabbiy o'yinni ko'rsatib bera olmaydi — o'yinchilar o'z his-tuyg'u va fikriga qarab mumkin bo'lgan o'yinni o'zlari yaratadi. Shuning uchun murabbiy «o'yinchilar uchun» emas, «o'yinchilar haqida» o'ylab vazifa tuzadi.",
      "ru": "Как говорил Хави, в «Барсе» прежде всего учат думать. Когнитивный процесс — три шага: извлечь информацию (смотреть, сканировать), обработать её (решение) и расположиться (действие в нужное время и в нужном месте). Тренер не может показать игру — игроки сами проявляют возможную игру по своим чувствам и мыслям. Поэтому тренер строит задачи, думая «об игроках», а не «за игроков»."
    },
    "cues": [
      {
        "uz": "To'p kelishidan oldin yelka orqali qarashni talab qiling",
        "ru": "Требуйте смотреть через плечо до прихода мяча"
      },
      {
        "uz": "Bir nechta to'g'ri yechimi bor vaziyatlar yarating",
        "ru": "Создавайте ситуации с несколькими правильными решениями"
      },
      {
        "uz": "Pauzada so'rang: «Nimani ko'rding? Yana nima qilish mumkin edi?»",
        "ru": "В паузе спрашивайте: «Что ты увидел? Что ещё можно было сделать?»"
      }
    ]
  },
  {
    "id": "n64",
    "category": "kids",
    "source": "afc24",
    "title": {
      "uz": "AFC ommaviy futbol falsafasi: 10 tamoyil",
      "ru": "Философия массового футбола AFC: 10 принципов"
    },
    "body": {
      "uz": "AFC ommaviy (grassroots) futbolni «professional bo'lmagan va elita bo'lmagan barcha futbol» deb ataydi: bolalar, o'smirlar, havaskorlar, faxriylar, nogironligi bor va ijtimoiy himoyaga muhtoj odamlar futboli. 10 tamoyil: 1) hamma o'ynash imkoniga ega; 2) o'yinchi birinchi o'rinda; 3) kamsitish yo'q; 4) halol o'yin hurmat qilinadi; 5) xavfsizlik — ustuvor, bolalarni himoya qilish majburiy; 6) futbol hamma joyda; 7) mashg'ulot yoshga mos, dinamik, sodda, qiziqarli va rag'batlantiruvchi; 8) munosabatlar, jamoaviylik va mahorat — asosiy qismlar; 9) ijtimoiy, emotsional, sog'liq va ta'lim foydasi muhim; 10) zavq, quvonch va to'pga muhabbat — asosiy tarkib.",
      "ru": "AFC называет массовым (grassroots) футболом «весь непрофессиональный и неэлитный футбол»: футбол детей, юношей, любителей, ветеранов, людей с инвалидностью и социально незащищённых. 10 принципов: 1) у каждого есть возможность играть; 2) игрок на первом месте; 3) никакой дискриминации; 4) честная игра уважается; 5) безопасность — приоритет, защита детей обязательна; 6) футбол везде; 7) занятия соответствуют возрасту — динамичные, простые, увлекательные и поощряющие; 8) отношения, командная работа и развитие навыков — ключевые составляющие; 9) важны социальная, эмоциональная, оздоровительная и образовательная польза; 10) удовольствие, радость и любовь к мячу — основа."
    },
    "cues": [
      {
        "uz": "Har mashg'ulotni shu ro'yxat bilan tekshiring: hamma o'ynadimi, hamma xursandmi?",
        "ru": "Проверяйте каждое занятие по этому списку: все ли играли, всем ли было в радость?"
      },
      {
        "uz": "Kuchsizlarni chetda qoldirmang — o'yin vaqti hammaga",
        "ru": "Не оставляйте слабых в стороне — игровое время для всех"
      },
      {
        "uz": "Natijadan oldin o'yinchi rivoji va zavqi turadi",
        "ru": "Развитие игрока и удовольствие важнее результата"
      }
    ]
  },
  {
    "id": "n65",
    "category": "kids",
    "source": "afc24",
    "title": {
      "uz": "AFC rivojlanish bosqichlari: 8 yoshgacha → 16+",
      "ru": "Фазы развития AFC: до 8 лет → 16+"
    },
    "body": {
      "uz": "AFC to'rtta bosqich ajratadi. Zavq bosqichi (8 yoshgacha): do'stlar bilan zavqlanish, to'pni his qilish, kichik o'yinlar 3×3/4×4, xavfsiz muhit va jozibali sharoit. Poydevor bosqichi (9–12): to'pni boshqarish mahorati, o'yinni o'qish, asosiy tushunchalarni anglash, tezlik va koordinatsiya, kichik o'yinlar 4×4/5×5/7×7/9×9. To'liq bosqich (13–16): 11×11 to'liq o'yinlar, kattalar qoidalari, jismoniy talablar, texnikani sayqallash, muntazam musobaqalar. Yakuniy bosqich (16+): kattalar musobaqalari, moslashuvchan o'yin (do'stona 5×5), «jiddiy zavq» (intensiv tayyorgarlik), yuqori darajaga yo'l va murabbiy ta'siri.",
      "ru": "AFC выделяет четыре фазы. Фаза удовольствия (до 8 лет): радость с друзьями, знакомство с мячом, малые игры 3×3/4×4, безопасная среда и привлекательные условия. Базовая фаза (9–12): владение мячом, чтение игры, понимание основных принципов, скорость и координация, малые игры 4×4/5×5/7×7/9×9. Полная фаза (13–16): матчи 11×11, взрослые правила, физические требования, шлифовка техники, регулярные соревнования. Финальная фаза (16+): взрослые соревнования, гибкие форматы (любительский 5×5), «серьёзное удовольствие» (интенсивная подготовка), связь с высшими уровнями и влияние тренера."
    },
    "cues": [
      {
        "uz": "8 yoshgacha 11×11 emas — 3×3 va 4×4 o'ynating",
        "ru": "До 8 лет не 11×11, а 3×3 и 4×4"
      },
      {
        "uz": "9–12 yoshda har o'yinchiga ko'p to'p teginishini bering",
        "ru": "В 9–12 лет давайте каждому много касаний мяча"
      },
      {
        "uz": "13 yoshdan musobaqa muntazam bo'lsin, lekin texnika ishi to'xtamasin",
        "ru": "С 13 лет — регулярные соревнования, но работа над техникой продолжается"
      }
    ]
  },
  {
    "id": "n66",
    "category": "method",
    "source": "afc24",
    "title": {
      "uz": "«Futbol hamma uchun»: ommaviy futbol nima uchun kerak",
      "ru": "«Футбол для всех»: зачем нужен массовый футбол"
    },
    "body": {
      "uz": "AFC shiori: «Futbol — hamma uchun, umrbod, jamiyat uchun, sog'liq uchun, sport uchun, ta'lim uchun, zavq uchun». Maqsadlar: ko'proq odamni o'yinga jalb qilish, futbolni targ'ib qilish, ko'ngillilarni rag'batlantirish, ijtimoiy qo'shilish, sog'lom turmush tarzi, yoshlarni ilhomlantirish va o'yinga umrbod qiziqish. AFC ta'kidlaydi: yulduz futbolchilar tayyorlash — ommaviy futbolning maqsadi emas, «qo'shimcha natijasi»; bu elita dasturlarining vazifasi. Umrbod qiziqish keyingi avlod muxlislari, o'yinchilari, murabbiylari va hakamlarini beradi. Murabbiylar, ko'ngillilar va ota-onalar roli alohida muhim.",
      "ru": "Девиз AFC: «Футбол — для всех, на всю жизнь, для общества, для здоровья, для спорта, для образования, для удовольствия». Цели: вовлекать больше людей, продвигать игру, поощрять волонтёров, социальная интеграция, здоровый образ жизни, вдохновлять молодёжь и прививать интерес к игре на всю жизнь. AFC подчёркивает: подготовка звёзд — не цель массового футбола, а «побочный продукт»; это задача элитных программ. Интерес на всю жизнь даёт следующее поколение болельщиков, игроков, тренеров и судей. Особенно важна роль тренеров, волонтёров и родителей."
    },
    "cues": [
      {
        "uz": "Asosiy ko'rsatkich — bolalar futbolni tashlamasligi (saqlab qolish)",
        "ru": "Главный показатель — дети не бросают футбол (удержание)"
      },
      {
        "uz": "Ota-onalarni jamoa hayotiga qo'shing",
        "ru": "Вовлекайте родителей в жизнь команды"
      },
      {
        "uz": "Mavsum oxirida o'yinchilardan so'rang: sizga yoqdimi?",
        "ru": "В конце сезона спросите игроков: вам понравилось?"
      }
    ]
  },
  {
    "id": "n67",
    "category": "kids",
    "source": "afc24",
    "title": {
      "uz": "Bolalar xavfsizligi va shaxsiy rivojlanish",
      "ru": "Безопасность детей и личностное развитие"
    },
    "body": {
      "uz": "AFC Xartiyasida bolalarni himoya qilish majburiy. Yozma siyosat bo'lishi kerak: futbolda bolalar xavfsizligi qanday ta'minlanadi, u mahalliy ta'lim qoidalari va xalqaro tajribaga mos va to'liq amalda ishlashi kerak. Shaxsiy rivojlanish sohasida: sog'liq va turmush tarzi bo'yicha ko'rsatmalar (ovqatlanish, chekishga qarshi), xavfsizlik (jihozlar, mashg'ulot amaliyoti), ta'limiy faoliyat (emotsional intellekt loyihalari, darsda futbol mavzulari).",
      "ru": "В Хартии AFC защита детей обязательна. Нужна письменная политика: как обеспечивается безопасность детей в футболе; она должна соответствовать местным образовательным нормам и международной практике и полностью применяться. В личностном развитии: рекомендации по здоровью и образу жизни (питание, против курения), безопасность (инвентарь, практика занятий), образовательные активности (проекты по эмоциональному интеллекту, футбольные темы на уроках)."
    },
    "cues": [
      {
        "uz": "Mashg'ulotdan oldin maydon va darvozalarni tekshiring (darvoza mahkammi?)",
        "ru": "Перед занятием проверяйте поле и ворота (закреплены ли ворота?)"
      },
      {
        "uz": "Bola hech qachon murabbiy bilan yolg'iz qolmasin; ota-onalar bilan aloqa ochiq bo'lsin",
        "ru": "Ребёнок не должен оставаться наедине с тренером; связь с родителями открыта"
      },
      {
        "uz": "Suv, ovqat va uyqu haqida bolalar bilan qisqa gaplashing",
        "ru": "Коротко говорите с детьми о воде, питании и сне"
      }
    ]
  },
  {
    "id": "n68",
    "category": "method",
    "source": "afc24",
    "title": {
      "uz": "Halol o'yin va hurmat kampaniyasi",
      "ru": "Честная игра и кампания уважения"
    },
    "body": {
      "uz": "AFC talabiga ko'ra ommaviy futbolda hurmat kampaniyasi bo'lishi kerak: raqiblarga, jamoadoshlarga, jamoa rahbarlariga, hakamlarga va ota-onalarga hurmat. Keyingi daraja — murabbiylar uchun xulq-atvor kodeksi, eng yuqorisi — ommaviy futbolda ishtirok etuvchi hamma uchun o'quv dasturi. Halol o'yin AFC 10 tamoyilidan biri.",
      "ru": "По требованию AFC в массовом футболе должна быть кампания уважения: к соперникам, партнёрам, руководителям команд, судьям и родителям. Следующий уровень — кодекс поведения для тренеров, высший — программа обучения для всех, кто участвует в массовом футболе. Честная игра — один из 10 принципов AFC."
    },
    "cues": [
      {
        "uz": "O'yindan oldin va keyin raqib va hakam bilan qo'l berib ko'rishish",
        "ru": "Рукопожатие с соперником и судьёй до и после игры"
      },
      {
        "uz": "Jamoa bilan birga 3–5 qoidadan iborat kodeks yozing",
        "ru": "Напишите вместе с командой кодекс из 3–5 правил"
      },
      {
        "uz": "Ota-onalar uchun ham qoidalar bo'lsin: faqat qo'llab-quvvatlash, ko'rsatma bermaslik",
        "ru": "Правила и для родителей: только поддержка, без указаний с трибуны"
      }
    ]
  },
  {
    "id": "n69",
    "category": "method",
    "source": "afc24",
    "title": {
      "uz": "Yaxshi ommaviy futbol klubi qanday bo'ladi",
      "ru": "Каким бывает хороший клуб массового футбола"
    },
    "body": {
      "uz": "AFC «Eng yaxshi ommaviy klub» mukofotida klubni yaxlit yondashuvi, o'yinchilar sonining o'sishi va ularni saqlab qolishi bo'yicha baholaydi. E'tibor: ishtirokchilar xilma-xilligi (yosh, jins, daraja, nogironlik), maktablar va mahalliy tashkilotlar bilan hamkorlik, faoliyat (mashg'ulotlar, loyihalar, tadbirlar, musobaqalar, halol o'yin, bolalarni himoya qilish siyosati). AFC «muntazam musobaqa» deb bir necha oy davom etadigan ligani ataydi, bir martalik festivalni emas. Yangi kelganlar uchun «boshlovchilar kuni», qizlar uchun «kelib sinab ko'r» mashg'ulotlari tavsiya qilinadi. Sifat belgisi — jamoalarni malakali (C yoki D litsenziyali) murabbiy boshqarishi va o'yinchilar mamnunligini o'rganish.",
      "ru": "В награде «Лучший клуб массового футбола» AFC оценивает целостный подход клуба, рост числа игроков и их удержание. Внимание: разнообразие участников (возраст, пол, уровень, инвалидность), партнёрство со школами и местными организациями, деятельность (тренировки, проекты, мероприятия, соревнования, честная игра, политика защиты детей). «Регулярным соревнованием» AFC называет лигу на несколько месяцев, а не разовый фестиваль. Рекомендуются «дни новичков» и для девочек занятия «приходи и попробуй». Признак качества — команды ведёт квалифицированный тренер (лицензия C или D) и изучается удовлетворённость игроков."
    },
    "cues": [
      {
        "uz": "Mavsum davomida muntazam o'yinlar rejalashtiring, faqat turnir emas",
        "ru": "Планируйте регулярные игры весь сезон, а не только турниры"
      },
      {
        "uz": "Yiliga bir necha marta ochiq «boshlovchilar kuni» o'tkazing",
        "ru": "Несколько раз в год проводите открытый «день новичков»"
      },
      {
        "uz": "Yaqin maktab bilan hamkorlik qiling",
        "ru": "Наладьте партнёрство с ближайшей школой"
      }
    ]
  },
  {
    "id": "n70",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Zamonaviy o'yinning jismoniy talablari",
      "ru": "Физические требования современной игры"
    },
    "body": {
      "uz": "O'yin 93–98 daqiqa davom etadi, sof o'yin vaqti 60 daqiqa atrofida. O'yinchi 10–13 km yuguradi: markaziy himoyachi 8–10, qanot himoyachisi va yarim himoyachisi 9–12, markaziy yarim himoyachi 11–13, hujumchi 9–10 km. Shundan 5–6 km sekin yugurish va yurish, 2,5–3,5 km o'rta va yuqori tezlik, 1,5–2,5 km anaerob chegarada, 600–1200 m keskin tezlanish (50–70 ta). Yana 15–30 sakrash, 30–50 kurash, tezlashishlar orasida 15–30 s tiklanish. Professionallar yiliga 60–70 o'yin o'ynaydi.",
      "ru": "Матч длится 93–98 минут, чистое время игры около 60 минут. Игрок пробегает 10–13 км: центральный защитник 8–10, крайний защитник и полузащитник 9–12, центральный полузащитник 11–13, нападающий 9–10 км. Из них 5–6 км медленный бег и ходьба, 2,5–3,5 км средняя и высокая скорость, 1,5–2,5 км на анаэробном пороге, 600–1200 м рывков (50–70). Плюс 15–30 прыжков, 30–50 единоборств, 15–30 с восстановления между рывками. Профессионалы играют 60–70 матчей в сезон."
    },
    "cues": [
      {
        "uz": "Futbol — yuqori intensiv uzlukli sport: aerob va anaerob chidamlilik hamda portlovchi tezlik kerak",
        "ru": "Футбол — высокоинтенсивный прерывистый спорт: нужны аэробная и анаэробная выносливость и взрывная скорость"
      },
      {
        "uz": "Jismoniy ishda iloji boricha to'pdan foydalaning",
        "ru": "В физической работе как можно чаще используйте мяч"
      },
      {
        "uz": "Yuklamani pozitsiyaga qarab rejalashtiring",
        "ru": "Планируйте нагрузку по позициям"
      }
    ]
  },
  {
    "id": "n71",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Chidamlilik zonalari: puls bo'yicha 1–5",
      "ru": "Зоны выносливости по пульсу: 1–5"
    },
    "body": {
      "uz": "1-zona — asosiy chidamlilik, maksimal pulsning 60–70% (120–140 zarba/min), sekin yugurish. 2-zona — aerob unumdorlik, 70–80% (140–160). 3-zona — aerob qobiliyat, 80–90% (160–175). 4-zona — maksimal aerob quvvat, 90–95% (175–180+). 5-zona — «qizil zona», 95–100%, laktatga chidamlilik. 1–2-zonada miqdor (uzoq ish), 3–5-zonada sifat va intensivlik muhim.",
      "ru": "Зона 1 — основная выносливость, 60–70% максимального пульса (120–140 уд/мин), медленный бег. Зона 2 — аэробная производительность, 70–80% (140–160). Зона 3 — аэробная способность, 80–90% (160–175). Зона 4 — максимальная аэробная мощность, 90–95% (175–180+). Зона 5 — «красная зона», 95–100%, устойчивость к молочной кислоте. В зонах 1–2 важен объём (длительная работа), в зонах 3–5 — качество и интенсивность."
    },
    "cues": [
      {
        "uz": "Uzoq yugurish: 20–60 daqiqa (eng yaxshisi 50), 1–2-zona",
        "ru": "Длительный бег: 20–60 минут (оптимально 50), зоны 1–2"
      },
      {
        "uz": "Interval: 3–12 daqiqalik seriyalar, kichik o'yinlar 5×5, 4×4, 3×3, orada puls 120–130 gacha tushadi",
        "ru": "Интервалы: подходы по 3–12 минут, игры 5×5, 4×4, 3×3, между ними пульс падает до 120–130"
      },
      {
        "uz": "Aerob qobiliyatdan oldin asosiy chidamlilikni (70–80%) rivojlantiring",
        "ru": "Перед аэробной способностью развивайте основную выносливость (70–80%)"
      }
    ]
  },
  {
    "id": "n72",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Uzlukli usul va fartlek",
      "ru": "Прерывистый метод и фартлек"
    },
    "body": {
      "uz": "Uzlukli ish — qisqa tezlashish va sekin yugurish navbatlashadi, puls dam paytida ham 150 dan tushmaydi; bu o'yinga eng yaqin usul. 5–8 daqiqalik seriyalar, jami 12–20 daqiqa, puls 85–100%. Nisbatni pozitsiyaga moslang: yarim himoyachilar 15″ : 15″, qanot o'yinchilari 10″ : 20″, hujumchilar va markaziy himoyachilar 5″ : 25″. Fartlek («tezlik o'yini») — tezlik erkin almashadigan yugurish, masalan 2 daqiqa 70% va 1 daqiqa 80–90%, jami 15–30 daqiqa.",
      "ru": "Прерывистая работа — короткие ускорения чередуются с медленным бегом, пульс и на отдыхе не ниже 150; это метод, ближе всего к игре. Подходы по 5–8 минут, всего 12–20 минут, пульс 85–100%. Соотношение по позициям: полузащитники 15″ : 15″, крайние игроки 10″ : 20″, нападающие и центральные защитники 5″ : 25″. Фартлек («игра скоростей») — бег со свободной сменой темпа, например 2 минуты на 70% и 1 минута на 80–90%, всего 15–30 минут."
    },
    "cues": [
      {
        "uz": "Uzlukli usul musobaqa oldidan va musobaqa davrida ayniqsa foydali",
        "ru": "Прерывистый метод особенно полезен перед соревнованиями и в их период"
      },
      {
        "uz": "Seriyalar orasida 5–10 daqiqa faol dam",
        "ru": "Между подходами 5–10 минут активного отдыха"
      },
      {
        "uz": "To'p bilan variantlar ham bor: yugurish + texnika",
        "ru": "Есть варианты с мячом: бег + техника"
      }
    ]
  },
  {
    "id": "n73",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Laktat (anaerob) mashg'ulot qoidalari",
      "ru": "Правила лактатной (анаэробной) тренировки"
    },
    "body": {
      "uz": "Takroriy ish 20 s dan 2 daqiqagacha (o'rtacha 1 daqiqa), 1–2 seriya, har birida 3–5 takror, puls 90–100%. Takrorlar orasida to'liq bo'lmagan dam (puls 130–140), seriyalar orasida to'liq (120–110). Bu juda og'ir ish: futbolchilar uchun aerob qobiliyat ustun, lekin tana laktatga ko'nikishi uchun vaqti-vaqti bilan kerak.",
      "ru": "Повторы от 20 секунд до 2 минут (в среднем 1 минута), 1–2 подхода по 3–5 повторов, пульс 90–100%. Между повторами неполное восстановление (пульс 130–140), между подходами полное (120–110). Это очень тяжёлая работа: для футболистов важнее аэробная способность, но время от времени она нужна, чтобы организм привыкал к молочной кислоте."
    },
    "cues": [
      {
        "uz": "Mavsum boshida 4–5 haftalik tayyorgarlikdan keyin boshlang",
        "ru": "Начинайте после 4–5 недель подготовки в начале сезона"
      },
      {
        "uz": "O'yindan 3 kun oldin o'tkazmang; ovqat uglevodga boy bo'lsin",
        "ru": "Не за 3 дня до матча; питание богатое углеводами"
      },
      {
        "uz": "15 yoshgacha mos emas",
        "ru": "Не подходит игрокам младше 15 лет"
      }
    ]
  },
  {
    "id": "n74",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Ikki tadqiqot: 4 × 4 daqiqa va 3 × 3 o'yin",
      "ru": "Два исследования: 4 × 4 минуты и игра 3 × 3"
    },
    "body": {
      "uz": "Norvegiya tadqiqoti (2001): maksimal pulsning 90–95% ida 4 daqiqalik 4 yugurish, orasida 3 daqiqa sekin yugurish; haftasiga 2 marta 25 daqiqadan 2 oy. Natija: maksimal kislorod iste'moli +10,8%, o'sha vaqtda yugurilgan masofa +20%. Shvetsiya tadqiqotlari: 33 × 20 m maydonda kichik darvozalarga darvozabonsiz 3 × 3 o'yin (3′ : 2′, 70″ : 20″, 4′ : 1′) pulsni 85–95% da ushlab, aerob qobiliyatni rivojlantiradi.",
      "ru": "Норвежское исследование (2001): 4 забега по 4 минуты на 90–95% максимального пульса, между ними 3 минуты трусцой; 2 раза в неделю по 25 минут в течение 2 месяцев. Результат: максимальное потребление кислорода +10,8%, дистанция за то же время +20%. Шведские исследования: игра 3 × 3 на малые ворота без вратарей на поле 33 × 20 м (3′ : 2′, 70″ : 20″, 4′ : 1′) держит пульс на 85–95% и развивает аэробную способность."
    },
    "cues": [
      {
        "uz": "3 × 3 da murabbiy doim ruhlantiradi va to'pni darhol beradi",
        "ru": "В 3 × 3 тренер постоянно подбадривает и сразу вводит мяч"
      },
      {
        "uz": "Intervallarni o'yinchilarning tayyorgarligiga moslang",
        "ru": "Подбирайте интервалы под уровень игроков"
      }
    ]
  },
  {
    "id": "n75",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Pulsni o'lchash va mashg'ulot pulsi",
      "ru": "Как измерять пульс и считать тренировочный пульс"
    },
    "body": {
      "uz": "Pulsni bilak yoki bo'yindan 15 s sanab 4 ga (yoki 10 s sanab 6 ga) ko'paytiring, yoki puls o'lchagichdan foydalaning. Maksimal pulsni maydonda aniqlash (P. Balsom testi): 400 m sekin yugurishdan keyin 6 maydon uzunligi, har biri tezroq, 3–4-uzunlikda sprint, 5–6-da maksimal tezlik; darhol pulsni o'lchang. Mashg'ulot pulsi = maksimal puls × foiz: masalan 199 × 0,80 = 159 va 199 × 0,85 = 169, demak 80–85% zonasi 159–169 zarba/min.",
      "ru": "Считайте пульс на запястье или шее 15 с и умножайте на 4 (или 10 с на 6), либо используйте пульсометр. Максимальный пульс на поле (тест П. Балсома): после 400 м трусцой 6 длин поля, каждая быстрее, на 3–4-й спринт, на 5–6-й максимальная скорость; сразу измерить пульс. Тренировочный пульс = максимальный × процент: например 199 × 0,80 = 159 и 199 × 0,85 = 169, то есть зона 80–85% — 159–169 уд/мин."
    },
    "cues": [
      {
        "uz": "Testni bir necha kunda 2–3 marta takrorlang",
        "ru": "Повторите тест 2–3 раза в разные дни"
      },
      {
        "uz": "O'yin kuni va oldingi kuni test o'tkazmang",
        "ru": "Не тестируйте в день матча и накануне"
      },
      {
        "uz": "220 − yosh formulasi faqat taxminiy",
        "ru": "Формула 220 − возраст лишь примерная"
      }
    ]
  },
  {
    "id": "n76",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Kuper testi va natijalar jadvali",
      "ru": "Тест Купера и таблица результатов"
    },
    "body": {
      "uz": "12 daqiqada 350–450 m lik aylanada iloji boricha uzoq yugurish. Jamoa sport turlari uchun baho: 3200 m dan ortiq — juda yaxshi, 2801–3200 — yaxshi, 2401–2800 — qoniqarsiz, 2000–2400 — yomon, 2000 dan kam — juda yomon. Taxminiy VO2max = masofa × 0,022 − 10,39 (3220 m → 60,5 ml/kg/min). Yaxshi futbolchilarda VO2max 58–68, 16–17 yoshlilarda 60–62 yaxshi natija.",
      "ru": "12 минут как можно дальше по кругу 350–450 м. Оценка для командных видов спорта: больше 3200 м — очень хорошо, 2801–3200 — хорошо, 2401–2800 — неудовлетворительно, 2000–2400 — плохо, меньше 2000 — очень плохо. Примерный VO2max = дистанция × 0,022 − 10,39 (3220 м → 60,5 мл/кг/мин). У хороших футболистов VO2max 58–68, у 16–17-летних хорошим считается 60–62."
    },
    "cues": [
      {
        "uz": "Natijaga qarab 4–5 ta teng guruh tuzing",
        "ru": "По результатам составьте 4–5 равных групп"
      },
      {
        "uz": "Natijaga motivatsiya va charchoq ta'sir qiladi",
        "ru": "На результат влияют мотивация и усталость"
      },
      {
        "uz": "Bobbi Robson: eng yaxshi test — o'yinning o'zi",
        "ru": "Бобби Робсон: лучший тест — сам матч"
      }
    ]
  },
  {
    "id": "n77",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Kuch usullari va yuklama",
      "ru": "Методы силовой тренировки и нагрузки"
    },
    "body": {
      "uz": "Maksimal kuch: maksimalning 85–100%, 1–5 takror, 5–8 seriya, dam 3–5 daqiqa, tez bajarish. Mushak massasi: 70–85%, 8–12 takror, 3–5 seriya, dam 1–2 daqiqa. Kuch chidamliligi: 30–60%, 15–20 takror yoki aylanma 15–30 s, dam 30 s. Tezlik-kuch: 30–60%, 6–10 takror, 3–6 seriya, portlovchi. Pliometrika: o'z vazni, 6–12 sakrash, 3–5 seriya, seriyalar orasida 3–4 daqiqa. Kontrast usul: og'ir yuklama va darhol futbol harakati (masalan, 3 × 90% o'tirish, 6 to'siq, zarba), 3–5 mashq, 2–5 takror.",
      "ru": "Максимальная сила: 85–100% максимума, 1–5 повторов, 5–8 подходов, отдых 3–5 минут, быстрое выполнение. Мышечная масса: 70–85%, 8–12 повторов, 3–5 подходов, отдых 1–2 минуты. Силовая выносливость: 30–60%, 15–20 повторов или круг по 15–30 с, отдых 30 с. Скоростная сила: 30–60%, 6–10 повторов, 3–6 подходов, взрывно. Плиометрика: вес тела, 6–12 прыжков, 3–5 подходов, между подходами 3–4 минуты. Контрастный метод: тяжёлая нагрузка и сразу футбольное действие (например, присед 3 × 90%, 6 барьеров, удар), 3–5 упражнений, 2–5 повторов."
    },
    "cues": [
      {
        "uz": "Yarim o'tirishda yuk 80% maksimumdan (taxm. 8 RM) oshmasin",
        "ru": "В приседаниях не больше 80% максимума (около 8 ПМ)"
      },
      {
        "uz": "Agonist va antagonist mushaklarni teng rivojlantiring",
        "ru": "Развивайте агонисты и антагонисты одинаково"
      },
      {
        "uz": "Badan qizdirishsiz va cho'zilishsiz kuch mashqi yo'q",
        "ru": "Без разминки и растяжки силовой работы нет"
      }
    ]
  },
  {
    "id": "n78",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Kuch tayyorgarligi bosqichlari va haftalik sikl",
      "ru": "Этапы силовой подготовки и недельный цикл"
    },
    "body": {
      "uz": "O'quv bosqichi — yuksiz, o'z vazni bilan. Ekstensiv bosqich — mushak asosi: aylanma 15–30 s, 2–3 seriya yoki 3 × 10 marta 50–70% bilan, haftasiga 2 marta. Intensiv bosqich — yuk oshadi, hajm kamayadi (20–40 s yoki 5–10 takror), maksimal kuch. Maxsus bosqich (musobaqa davri) — kontrast kuch va pliometrika, haftada kamida 1 marta. Haftalik sikl: 1-kun (o'yindan keyin) — tiklanish va mustahkamlash, cho'zilish; 2-kun — umumiy va maxsus kuch; 4–5-kun (o'yin arafasi) — quvvat, reaktiv kuch, tezlik.",
      "ru": "Обучающая стадия — без отягощений, весом тела. Экстенсивная — мышечная база: круг 15–30 с, 2–3 подхода или 3 × 10 при 50–70%, 2 раза в неделю. Интенсивная — нагрузка растёт, объём падает (20–40 с или 5–10 повторов), максимальная сила. Специальная (период соревнований) — контрастная сила и плиометрика, не реже раза в неделю. Недельный цикл: 1-й день (после матча) — восстановление и укрепление, растяжка; 2-й день — общая и специальная сила; 4–5-й день (канун матча) — мощность, реактивная сила, скорость."
    },
    "cues": [
      {
        "uz": "Tayyorgarlik: 1-hafta 2 seriya, 2-hafta 3, 3-hafta 3–4, 4-hafta yengil",
        "ru": "Подготовка: 1-я неделя 2 подхода, 2-я 3, 3-я 3–4, 4-я разгрузка"
      },
      {
        "uz": "Kuchdan keyin texnik mashg'ulot ayniqsa samarali",
        "ru": "Техника после силовой работы особенно эффективна"
      },
      {
        "uz": "Noto'g'ri tanlangan yuk pay, boylam va mushak jarohatiga olib keladi",
        "ru": "Неправильно подобранный вес ведёт к травмам сухожилий, связок и мышц"
      }
    ]
  },
  {
    "id": "n79",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "15–16 yoshlilar uchun mushak qurish dasturi",
      "ru": "Программа укрепления мышц для 15–16 лет"
    },
    "body": {
      "uz": "1-sikl (3 hafta, o'quv): o'z vazni + yengil yuk, 10–20 takror yoki 20–45 s, 2–3 seriya, dam 40 s–1 daqiqa, haftasiga 2–3 marta; pliometrika — past sakrashlar, 6–10 takror, 3–4 seriya. 2-sikl (5–6 hafta, ekstensiv): tezlik-kuch 30–50%, 10 takror yoki 15–30 s, 3–4 seriya; o'rtacha balandlikdagi sakrashlar va yugurish. 3-sikl (musobaqa, 5–6 hafta): kontrast kuch, 4 mashq, 3–4 takror; sakrash seriyalari, sprint va zarba. 4-sikl (2–3 hafta) — yengil: boshqa sport turlari, umumiy tonus, egiluvchanlik.",
      "ru": "Цикл 1 (3 недели, обучающий): вес тела + лёгкие отягощения, 10–20 повторов или 20–45 с, 2–3 подхода, отдых 40 с–1 мин, 2–3 раза в неделю; плиометрика — низкие прыжки, 6–10 повторов, 3–4 подхода. Цикл 2 (5–6 недель, экстенсивный): скоростная сила 30–50%, 10 повторов или 15–30 с, 3–4 подхода; прыжки средней высоты и бег. Цикл 3 (соревнования, 5–6 недель): контрастная сила, 4 упражнения, 3–4 повтора; серии прыжков, спринт и удар. Цикл 4 (2–3 недели) — разгрузка: другие виды спорта, общий тонус, гибкость."
    },
    "cues": [
      {
        "uz": "Har mushak ishi koordinatsiya va texnika bilan davom etadi",
        "ru": "После силовой работы — координация и техника"
      },
      {
        "uz": "Dastur o'yinchining tanasi va tajribasiga moslanadi",
        "ru": "Программа подбирается под телосложение и опыт игрока"
      }
    ]
  },
  {
    "id": "n80",
    "category": "physical",
    "source": "fifaPhys",
    "title": {
      "uz": "Tezlik mashg'ulotini rejalashtirish",
      "ru": "Как планировать тренировку скорости"
    },
    "body": {
      "uz": "Haftasiga 2 ta tezlik mashg'uloti: hafta boshida bajarish tezligi, oxirida reaksiya va chaqqonlik. Alaktat tezlik: maksimalning 95–100%, 2–8 s (10–50 m), 4–8 takror, 3–5 seriya, jami 300–600 m, dam 1:10–1:20, seriyalar orasida 4–8 daqiqa. Laktat tezlik: 90–95%, 9–20 s (50–150 m), 3–5 takror, 2–4 seriya, jami 600–1200 m, seriyalar orasida 7–10 daqiqa. Bir urinish 7–8 s dan (yoshlarda 5–6 s dan) oshmasin.",
      "ru": "2 тренировки скорости в неделю: в начале недели скорость выполнения, в конце — реакция и живость. Алактатная скорость: 95–100% максимума, 2–8 с (10–50 м), 4–8 повторов, 3–5 подходов, всего 300–600 м, отдых 1:10–1:20, между подходами 4–8 минут. Лактатная скорость: 90–95%, 9–20 с (50–150 м), 3–5 повторов, 2–4 подхода, всего 600–1200 м, между подходами 7–10 минут. Одно усилие не дольше 7–8 с (у юных 5–6 с)."
    },
    "cues": [
      {
        "uz": "Tezlik — mashg'ulot boshida, dam olgandan keyin",
        "ru": "Скорость — в начале тренировки, после отдыха"
      },
      {
        "uz": "Tezlikdan keyingi texnik ish sifatliroq bo'ladi",
        "ru": "Техника после скорости получается качественнее"
      },
      {
        "uz": "Oxirida yengil yugurish va cho'zilish majburiy",
        "ru": "В конце обязательны лёгкий бег и растяжка"
      }
    ]
  },
  {
    "id": "n81",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Pozitsion o'yin nima va 4 xil ustunlik",
      "ru": "Что такое позиционная игра и 4 вида превосходства"
    },
    "body": {
      "uz": "Pozitsion o'yin — o'yinni to'g'ri joylashuv va harakat orqali nazorat qilish uslubi: jamoa to'pni bir qadamdan oldinga olib boradi, ustunlik va «erkin o'yinchi»ni (vaqti va joyi bor, burilib 2 va undan ko'p teginish qila oladigan o'yinchi) qidiradi. Ildizi — Mixels va Kroyffning «total futboli», keyin Gvardiola. Ustunliklar: son (to'p atrofida raqibdan ko'p bo'lish, darvozabon ham qatnashadi), sifat (kuchli o'yinchini 1×1 ga chiqarish), pozitsion (yaxshi joylashgan jamoaning vaqti va joyi ko'p: bitta vertikalda 2 tadan, bitta gorizontalda 3 tadan ortiq o'yinchi turmaydi) va ijtimoiy-hissiy (jamoaviy birlik).",
      "ru": "Позиционная игра — стиль контроля игры через организованное расположение и движение: команда продвигает мяч шаг за шагом в поиске превосходства и «свободного игрока» (у которого есть время и место, чтобы развернуться и сделать 2 и больше касаний). Корни — «тотальный футбол» Михелса и Кройфа, затем Гвардиола. Превосходства: численное (больше игроков у мяча, участвует и вратарь), качественное (сильный игрок в 1×1), позиционное (у лучше расположенной команды больше времени и места: не более 2 игроков на одной вертикали и 3 на одной горизонтали) и социально-эмоциональное (командное единство)."
    },
    "cues": [
      {
        "uz": "Mashg'ulot savoli: «Qayerda bizda ustunlik bor?»",
        "ru": "Вопрос на тренировке: «Где у нас превосходство?»"
      },
      {
        "uz": "Ustunlik topildi — o'yinni o'sha yerdan rivojlantiring",
        "ru": "Нашли превосходство — развивайте атаку оттуда"
      },
      {
        "uz": "Ustunliklar doim o'zgaradi: o'yinchilar qachon va qayerga surilishni bilishi kerak",
        "ru": "Превосходства меняются: игроки должны знать, когда и куда смещаться"
      }
    ]
  },
  {
    "id": "n82",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Gvardiolaning 10 ta tamoyili",
      "ru": "Десять принципов Гвардиолы"
    },
    "body": {
      "uz": "«O'yinchilarga moslashing, lekin tamoyillar o'zgarmaydi». 1) To'pni nazorat qilish — hujum ham, himoya ham. 2) Chiziqlar orasida joylashish. 3) Maydonni to'g'ri qoplash: eni va bo'yiga cho'zish. 4) Vertikal variantni qidirish: ko'ndalang va orqaga paslar — vosita. 5) Markazni nazorat qilish. 6) Qisqa paslar. 7) Orqadan o'yin boshlash. 8) Kombinatsiyalar bilan oldinga borish. 9) To'psiz ixcham bo'lish. 10) Kontrpressing — yo'qotgan zahoti qaytarib olish.",
      "ru": "«Подстраивайтесь под игроков, но принципы не меняются». 1) Контроль мяча — и атака, и защита. 2) Позиция между линиями. 3) Оптимальное покрытие поля: растянуть соперника в ширину и глубину. 4) Поиск вертикали: поперечные и обратные пасы — лишь средство. 5) Контроль центра. 6) Короткий пас. 7) Начало атаки от своих ворот. 8) Продвижение через комбинации. 9) Компактность без мяча. 10) Контрпрессинг — вернуть мяч сразу после потери."
    },
    "cues": [
      {
        "uz": "Har mashg'ulot shu tamoyillardan biriga xizmat qilsin",
        "ru": "Каждая тренировка работает на один из принципов"
      },
      {
        "uz": "Taktika raqibga qarab o'zgaradi, tamoyillar esa yo'q",
        "ru": "Тактика меняется под соперника, принципы — нет"
      }
    ]
  },
  {
    "id": "n83",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Integratsiyalashgan mashg'ulot (Barselona usuli)",
      "ru": "Интегрированная тренировка (метод «Барселоны»)"
    },
    "body": {
      "uz": "Pako Seyrulo metodikasi: texnik-taktik, jismoniy, psixologik va ko'rish qobiliyatlari bir-biridan ajralmaydi, asosiy e'tibor doim texnika va taktikada. «Tezlikni har kuni mashq qilamiz — futbolning o'zi tezlik: to'p va raqibga nisbatan yugurish». Muhim — qancha emas, qayerga va qachon yugurish. Mavqega qarab yuklama turlicha: markaziy himoyachi qisqa sprint, yarim himoyachi ko'p masofa. Ba'zi umumiy ish (zal, kuch) baribir alohida qilinadi. Murabbiy — buyruq beruvchi emas, yechimga olib boruvchi yo'lboshchi.",
      "ru": "Методика Пако Сейрулло: технико-тактические, физические, психологические и зрительные качества неразделимы, главный акцент всегда на технике и тактике. «Скорость мы тренируем каждый день — футбол и есть скорость: бег относительно мяча и соперника». Важно не сколько бегать, а куда и когда. Нагрузка зависит от позиции: центральному защитнику — короткие спринты, полузащитнику — объём. Часть общей работы (зал, сила) всё равно делается отдельно. Тренер — не командир, а проводник к решению."
    },
    "cues": [
      {
        "uz": "Jismoniy yuklamani o'yin mashqlari ichiga joylang",
        "ru": "Встраивайте физическую нагрузку в игровые упражнения"
      },
      {
        "uz": "Bir hafta mavzusiga mos jismoniy fokus tanlang",
        "ru": "Физический акцент недели — под тактическую тему недели"
      }
    ]
  },
  {
    "id": "n84",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Strukturali mikrosikl: 4 bosqich",
      "ru": "Структурный микроцикл: 4 фазы"
    },
    "body": {
      "uz": "Mavsum 7 haftalik sikllarga, har biri 5 kunlik mikrosikllarga bo'linadi. 1) Tiklanish: o'yindan keyin; 60 daqiqadan ko'p o'ynaganlar — yengil yugurish, massaj, rolik, rezina bilan kuch, rondo va 20 daqiqagacha yengil pozitsion o'yin; kam o'ynaganlar — texnik-taktik aylanma, jadal pozitsion mashq va kichik o'yin. 2) Rag'batlantirish: haftaning eng yuqori hajmi va jadalligi (2–2,5 soat yoki 2 mashg'ulot), kuch aylanmalari doim to'p bilan, kechqurun asosiy taktik ish. 3) Optimallashtirish (o'yindan 2 kun oldin): jadal, lekin qisqa (1–1,5 soat), kam gapirish, rondo, 4×4+3 yoki 5×5+3, yakunlash aylanmasi, standartlar. 4) Faollashtirish (o'yindan bir kun oldin): 40–60 daqiqa, past jadallik, rondo, tezlik va reaksiya, kichik o'yin.",
      "ru": "Сезон делится на циклы по 7 недель, каждый — на микроциклы по 5 дней. 1) Восстановление: после игры; сыгравшие больше 60 минут — лёгкий бег, массаж, ролик, сила с резиной, рондо и лёгкая позиционная игра до 20 минут; мало игравшие — технико-тактическая круговая, интенсивная позиционная игра и малая игра. 2) Стимуляция: самый большой объём и интенсивность недели (2–2,5 часа или 2 тренировки), силовые круговые всегда с мячом, вечером — основная тактика. 3) Оптимизация (за 2 дня до игры): интенсивно, но коротко (1–1,5 часа), минимум слов, рондо, 4×4+3 или 5×5+3, круговая на завершение, стандарты. 4) Активация (за день до игры): 40–60 минут, низкая интенсивность, рондо, скорость и реакция, малая игра."
    },
    "cues": [
      {
        "uz": "O'yindan keyingi kuni tarkibni ikki guruhga bo'lib ishlang",
        "ru": "После игры делите состав на две группы"
      },
      {
        "uz": "Mavsum oldidan to'psiz «yoqilg'i quyish» shart emas: charchoq birinchi 5 o'yinda bilinadi (Seyrulo)",
        "ru": "Предсезонная «заправка» без мяча не нужна: усталость скажется в первых 5 играх (Сейрулло)"
      }
    ]
  },
  {
    "id": "n85",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Samarali mashg'ulotning qat'iy qoidalari",
      "ru": "Обязательные правила эффективной тренировки"
    },
    "body": {
      "uz": "Yaxshi reja va tashkilot (uzilishlar, navbat kutish yo'q); kam ko'rsatma — ko'p gapirish o'rganishni sekinlashtiradi; aniq fikr: nimani va qanday yaxshilash; texnika, taktika va jismoniy ish muvozanati; mashg'ulotni o'yinni boshlagandek jadal boshlang; murabbiy energiyasi; miqdordan sifat; xilma-xillik; oddiydan murakkabga; o'yinga o'xshash vaziyatlar; maksimal tezlikda bajarish (sifat keyin keladi) va o'yin jadalligi.",
      "ru": "Хороший план и организация (без пауз и очередей); меньше инструкций — избыток слов тормозит обучение; конкретная обратная связь: что и как улучшить; баланс техники, тактики и физики; начинайте тренировку так же энергично, как матч; энергия тренера; качество важнее количества; разнообразие; от простого к сложному; игровые ситуации; выполнение на максимальной скорости (качество придёт) и игровая интенсивность."
    },
    "cues": [
      {
        "uz": "«Mashg'ulotning mualliflik huquqi yo'q: farq — talab va energiyada» (Konte)",
        "ru": "«У тренировки нет авторских прав: разница — в требованиях и энергии» (Конте)"
      },
      {
        "uz": "O'yinchi qulaylik zonasidan tashqarida ishlagandagina aql tezligi o'sadi",
        "ru": "Ментальная скорость растёт, только когда игрок выходит из зоны комфорта"
      }
    ]
  },
  {
    "id": "n86",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Aql tezligi va rondo",
      "ru": "Ментальная скорость и рондо"
    },
    "body": {
      "uz": "Elita o'yinchisini oddiydan qaror tezligi ajratadi (Xavi, Iniesta, Busketsda ajoyib jismoniy ma'lumot yo'q edi). Uni o'yinga o'xshash, tor joyda, kam teginish bilan va maksimal tezlikda mashq qilish orqali rivojlantiriladi. Rondo — buning asosiy vositasi: «Zarbadan tashqari o'yindagi hamma narsa rondoda bor» (Kroyff). Rondo idrok va qaror, 1–2 teginishli pas, birinchi teginish, qisqa pas, jamoaviylik va himoyada oldindan ko'rish, bosim, to'pni ushlashni rivojlantiradi. Keyingi qadam — joyi kattaroq pozitsion o'yin (Gvardiola: 15×10 m, 4×4+3).",
      "ru": "Элитного игрока от среднего отличает скорость решений (у Хави, Иньесты, Бускетса не было выдающихся физических данных). Её развивают в игровых условиях: тесно, в мало касаний и на максимальной скорости. Главный инструмент — рондо: «В рондо есть всё, что бывает в матче, кроме удара» (Кройф). Рондо развивает восприятие и решения, пас в 1–2 касания, первое касание, короткий пас, командность, а в обороне — предвидение, прессинг и отбор. Следующий шаг — позиционная игра на большем поле (у Гвардиолы 15×10 м, 4×4+3)."
    },
    "cues": [
      {
        "uz": "Mashg'ulotni rondo bilan boshlang, keyin taktik o'yinlarga o'ting",
        "ru": "Начинайте с рондо, затем переходите к тактическим играм"
      },
      {
        "uz": "Pas bir xil yo'lda emas: chap, o'ng va markazda variant bo'lsin",
        "ru": "Варианты паса не на одной линии: слева, справа и в центре"
      }
    ]
  },
  {
    "id": "n87",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Gvardiolaning 20 zonasi va 3 qoidasi",
      "ru": "20 зон Гвардиолы и 3 правила"
    },
    "body": {
      "uz": "Maydon 5 vertikal yo'lak (2 qanot, 2 yarim qanot, markaz) va 4 gorizontal zonaga bo'linadi — 20 zona. Qanot — «variantlari cheklangan zona» (chiziq bor), yarim qanot esa markaz tiqilinchidan uzoq, lekin zarba va kirib boruvchi pas uchun yetarlicha yaqin. Qoidalar: 1) bitta vertikalda 2 tadan, bitta gorizontalda 3 tadan ko'p o'yinchi bo'lmaydi, qanot zonasida — bittadan. 2) To'pni saqlash, ortiqcha yuklash yoki raqibni tortish uchun vaqtincha ko'proq bo'lish mumkin, keyin zonaga qaytiladi. 3) To'p bitta zona ichida emas, zonadan zonaga o'ynaladi; oldinga diagonal pas afzal. Bu qoidalar so'nggi uchdan birgacha; u yerda o'yinchilar erkin.",
      "ru": "Поле делится на 5 продольных коридоров (2 фланга, 2 полуфланга, центр) и 4 поперечные зоны — 20 зон. Фланг — «зона ограниченных вариантов» (мешает бровка), полуфланг далеко от тесноты центра, но достаточно близко для удара и проникающей передачи. Правила: 1) не больше 2 игроков на одной вертикали и 3 на одной горизонтали, во фланговой зоне — по одному. 2) Временно можно больше — чтобы сохранить мяч, перегрузить зону или выманить соперника, затем вернуться в свою зону. 3) Мяч играют не внутри зоны, а из зоны в зону; вперёд лучше диагональный пас. Правила действуют до последней трети, там игроки свободны."
    },
    "cues": [
      {
        "uz": "Mashg'ulot maydonini konus yoki chiziq bilan zonalarga bo'ling",
        "ru": "Размечайте тренировочное поле на зоны"
      },
      {
        "uz": "Qanotda ikki yo'l: ichkariga kirgan chetki himoyachi + keng qanot yoki overlap + ichkariga kirgan qanot",
        "ru": "На фланге две схемы: инвертированный крайний + широкий вингер или подключение крайнего + инвертированный вингер"
      }
    ]
  },
  {
    "id": "n88",
    "category": "pro",
    "source": "posPlay",
    "title": {
      "uz": "Orqadan o'yin: La Volpe chiqishi, 15 pas, «7 tashqarida – 3 ichkarida», «La Pausa»",
      "ru": "Розыгрыш: выход Ла Вольпе, 15 передач, «7 снаружи – 3 внутри», «Ла Пауса»"
    },
    "body": {
      "uz": "La Volpe chiqishi (salida Lavolpiana): tayanch yarim himoyachi 2 markaziy himoyachi orasiga tushadi, ular kengayadi, chetki himoyachilar baland va keng — ikki hujumchi bosayotganda qulay. Uch hujumchi bosganda to'rtlik saqlanadi, bir yarim himoyachi 6-raqam yoniga tushadi. Gvardiolaning «15 pas qoidasi»: kamida 15 ta pas qilinmaguncha jamoa hujum tuzilmasiga joylashib, o'tishlarga tayyor bo'lmaydi. «7 tashqarida – 3 ichkarida»: 3 yarim himoyachi markazda temp va yo'nalishni boshqaradi, 7 kishi kenglik va chuqurlik beradi, ular almashib turadi. «La Pausa»: to'p egasi bir lahza to'xtab, himoyachini o'ziga tortadi, keyin u ochgan joyga o'ynaydi.",
      "ru": "Выход Ла Вольпе (salida Lavolpiana): опорный опускается между 2 центральными защитниками, те расходятся, крайние — высоко и широко; удобно против прессинга в два нападающих. Против трёх — четвёрка сохраняется, один полузащитник опускается к опорному. «Правило 15 передач» Гвардиолы: пока не сделано минимум 15 передач, команда не успевает занять атакующую структуру и подготовиться к переходам. «7 снаружи – 3 внутри»: 3 полузащитника в центре управляют темпом и направлением, 7 дают ширину и глубину, они меняются. «Ла Пауса»: владеющий на мгновение замирает, притягивает защитника и играет в открывшееся пространство."
    },
    "cues": [
      {
        "uz": "Markaziy himoyachi bo'sh joyga to'p bilan chiqsa, raqib joyidan qo'zg'aladi",
        "ru": "Центральный защитник, продвигаясь с мячом, сдвигает соперника с места"
      },
      {
        "uz": "Darvozabon — son ustunligi uchun birinchi hujumchi (Kroyff)",
        "ru": "Вратарь — первый атакующий для численного превосходства (Кройф)"
      }
    ]
  },
  {
    "id": "n89",
    "category": "pro",
    "source": "xabi",
    "title": {
      "uz": "Pozitsionizm va relyatsionizm (Xabi Alonso)",
      "ru": "Позиционизм и реляционизм (Хаби Алонсо)"
    },
    "body": {
      "uz": "Pozitsionizm (Gvardiola): tuzilma, joy va qat'iy pozitsion intizom; maydon zonalarga bo'lingan, o'yinchi zonasini egallaydi, to'p sabr bilan aylantiriladi. Relyatsionizm (Anchelotti, Diniz): o'yinchilar o'rtasidagi aloqa va moslashish, joy oldindan bor narsa emas — harakat va o'zaro munosabatdan paydo bo'ladi. Alonso ikkalasini birlashtiradi: himoya va o'rta chiziqda tuzilma, so'nggi uchdan birda erkinlik (masalan, Virtsning erkin roli). «Futbol — to'pga nisbatan qaysi joyni va nima uchun egallashing». Natija: 2023/24 Bundesliga — mag'lubiyatsiz chempion.",
      "ru": "Позиционизм (Гвардиола): структура, пространство и строгая позиционная дисциплина; поле делится на зоны, игрок занимает свою, мяч терпеливо катают. Реляционизм (Анчелотти, Диниз): связи между игроками и адаптация, пространство не дано заранее — оно рождается из движения и взаимодействия. Алонсо соединяет оба: структура в обороне и центре поля, свобода в последней трети (например, свободная роль Вирца). «Футбол — это то, какое место ты занимаешь относительно мяча и зачем». Итог: Бундеслига 2023/24 — чемпион без поражений."
    },
    "cues": [
      {
        "uz": "Asosiy tuzilmani bering, qaror qabul qilishni o'yinchiga qoldiring",
        "ru": "Дайте базовую структуру, а решения оставьте игроку"
      },
      {
        "uz": "Kimdir zonasini tashlasa, sherigi uning o'rnini sug'urtalaydi",
        "ru": "Ушёл игрок из зоны — партнёр страхует его место"
      }
    ]
  },
  {
    "id": "n90",
    "category": "pro",
    "source": "xabi",
    "title": {
      "uz": "3-4-2-1 va uning o'zgarishlari",
      "ru": "3-4-2-1 и его трансформации"
    },
    "body": {
      "uz": "Asosiy shakl 3-4-2-1. To'p bilan o'rta blokka qarshi — 3-2-4-1 (3-2-2-3): orqada 3-2 xavfsizlik, oldinda 5 kishi; qanot himoyachilari keng. Past blokka qarshi — 3-2-5: 5 hujumchi har bir vertikal yo'lakda, 3-2 «qolgan himoya». To'psiz — 5-2-2-1: qanot himoyachilari himoya chizig'iga tushadi, markaz yopiladi, raqib qanotga yo'naltiriladi. Ikki tayanch yarim himoyachi yaqin va turli balandlikda turadi: biri oldinga chiqsa, ikkinchisi orqada qoladi. Hujumlar teng taqsimlangan: 33% chap, 34% markaz, 33% o'ng.",
      "ru": "Базовая схема 3-4-2-1. С мячом против среднего блока — 3-2-4-1 (3-2-2-3): сзади страховка 3-2, впереди 5 игроков; вингбеки широко. Против низкого блока — 3-2-5: 5 атакующих в каждом продольном коридоре, 3-2 — «оставшаяся оборона». Без мяча — 5-2-2-1: вингбеки опускаются в линию обороны, центр закрыт, соперника уводят на фланг. Двое опорных рядом и на разной высоте: один уходит вперёд — второй остаётся. Атаки распределены поровну: 33% слева, 34% через центр, 33% справа."
    },
    "cues": [
      {
        "uz": "«Raqamlar haqida kam gapiramiz — o'yinda qayerda ustunlik bo'lishi haqida ko'proq» (Alonso)",
        "ru": "«О цифрах говорим мало — больше о том, где будет преимущество» (Алонсо)"
      },
      {
        "uz": "Hujumlarni bir tomonga bog'lamang — raqib qayerdan kutishni bilmasin",
        "ru": "Не привязывайте атаки к одной стороне — сопернику нечего «читать»"
      }
    ]
  },
  {
    "id": "n91",
    "category": "pro",
    "source": "xabi",
    "title": {
      "uz": "O'rta blokni yorish: bosimni chaqirish va uchinchi o'yinchi",
      "ru": "Как вскрыть средний блок: приглашение прессинга и третий игрок"
    },
    "body": {
      "uz": "Orqaga pas raqibni bosimga chorlaydi — u bo'yiga cho'ziladi va chiziqlari orasida bo'shliq paydo bo'ladi. Shu payt vertikal uchinchi o'yinchi kombinatsiyasi: tayanch to'pni oladi, ikkinchi tayanchga beradi va oldinga yuguradi; ikkinchi tayanch hujumkor yarim himoyachiga, u esa yugurib kelayotgan tayanchga beradi — ketma-ket ikki uchinchi o'yinchi. «Yuqoriga – orqaga – oldinga»: oldinga pas, orqaga qaytarish va yana oldinga — «sun'iy o'tish» yaratadi. Avval ichkariga, keyin tashqariga. Agar raqib bosmasa, hujumkor yarim himoyachi bo'sh joyga tushib, vaqt bilan kirib boruvchi pas beradi.",
      "ru": "Пас назад приглашает соперника прессинговать — он растягивается в глубину, между линиями появляются разрывы. В этот момент вертикальная комбинация с третьим: опорный получает, отдаёт второму опорному и бежит вперёд; второй опорный — на атакующего полузащитника, тот — набегающему опорному: два «третьих» подряд. «Вверх – назад – вперёд»: пас вперёд, скидка и снова вперёд создают «искусственный переход». Сначала внутрь, потом наружу. Если соперник не прессингует, атакующий полузащитник опускается в свободную зону и со временем отдаёт проникающий пас."
    },
    "cues": [
      {
        "uz": "Kimdir doim chuqurlikda turib, raqib himoya chizig'ini ushlab tursin",
        "ru": "Кто-то всегда держит глубину, не давая линии обороны подняться"
      },
      {
        "uz": "Kombinatsiyalarni shunday mashq qilingki, o'yinda avtomatik bo'lsin",
        "ru": "Отрабатывайте комбинации до автоматизма"
      }
    ]
  },
  {
    "id": "n92",
    "category": "pro",
    "source": "xabi",
    "title": {
      "uz": "Past blokka qarshi: og'dirish, «zinapoya», «corta luz»",
      "ru": "Против низкого блока: «наклон», «лесенка», «corta luz»"
    },
    "body": {
      "uz": "Markazda ortiqcha yuklab, qanotni yakkalash: raqib ichkariga yig'iladi, chetda joy ochiladi. Relyatsion vositalar (Braziliya maktabi): to'p tomonga hamma suriladi — «og'dirish» (tilting), raqib muvozanatini yo'qotadi; «toco y me voy» — pas ber va harakatlan; «tabelas» — devor paslar; «escadinhas» — qanotdan markazga 3 va undan ko'p o'yinchidan diagonal «zinapoya»; «corta luz» (uchtasi bir chiziqda) — o'rtadagi o'yinchi to'pga tegmay o'tkazib yuboradi va o'zi bo'sh joyga yuguradi. Qanotdan baland oshirma o'rniga orqaga oshirma yoki «noaniqlik koridori»ga (darvozabon va himoyachilar orasiga) past kuchli oshirma.",
      "ru": "Перегрузка центра и изоляция фланга: соперник сжимается внутрь, у бровки открывается место. Реляционные средства (бразильская школа): все смещаются к мячу — «наклон» (tilting), соперник теряет баланс; «toco y me voy» — отдай и открывайся; «tabelas» — стенки; «escadinhas» — диагональная «лесенка» из 3 и более игроков от фланга к центру; «corta luz» (трое в линию) — средний пропускает мяч, не касаясь, и сам убегает в свободную зону. С фланга вместо навеса — передача назад (cut-back) или сильная низовая в «коридор неуверенности» между вратарём и защитниками."
    },
    "cues": [
      {
        "uz": "Statik o'yin — past blokning do'sti: to'xtamang",
        "ru": "Статичная игра — союзник низкого блока: не стойте"
      },
      {
        "uz": "Dribling ikki himoyachini tortadi — boshqa joyda ustunlik paydo bo'ladi",
        "ru": "Дриблинг стягивает двоих — превосходство появляется в другом месте"
      }
    ]
  },
  {
    "id": "n93",
    "category": "pro",
    "source": "xabi",
    "title": {
      "uz": "Kontrpressing, shaxsiy pressing va ixcham blok",
      "ru": "Контрпрессинг, персональный прессинг и компактный блок"
    },
    "body": {
      "uz": "Leverkuzen eng kam to'p tortib olish, to'xtatish va tozalash qilib, eng kam gol o'tkazdi: to'pni ko'p ushlash — eng yaxshi himoya, yaqin joylashuv esa yo'qotishdan keyin darhol bosim beradi. Yo'qotganda: to'p egasini o'rab olish, tayanchlar oldinda, markaziy himoyachilar «qolgan himoya» (3-2). Yuqori pressing — shaxsiy: har bir o'yinchining o'z raqibi; signallar — orqaga pas, yomon qabul, to'p qanotda. Chuqur himoyada 5-2-2-1: chiziqlar orasi 8–12 m, markaz yopiq, to'p qanotga borsa butun blok suriladi. To'p olinganda — tez va vertikal: hujumchi ushlab turadi, qanot o'yinchisi chiziq ortiga yuguradi, jarima maydoniga to'lqin bo'lib kiriladi.",
      "ru": "Леверкузен делал меньше всех отборов, перехватов и выносов — и пропустил меньше всех: владение мячом — лучшая защита, а близкое расположение даёт мгновенный прессинг после потери. При потере: окружить владеющего, опорные впереди, центральные защитники — «оставшаяся оборона» (3-2). Высокий прессинг — персональный: у каждого свой соперник; сигналы — пас назад, плохой приём, мяч на фланге. В глубокой обороне 5-2-2-1: между линиями 8–12 м, центр закрыт, мяч ушёл на фланг — смещается весь блок. После отбора — быстро и вертикально: нападающий держит мяч, вингер убегает за спину, в штрафную врываются волной."
    },
    "cues": [
      {
        "uz": "Yo'qotishdan keyingi birinchi 5 soniya hal qiladi",
        "ru": "Первые 5 секунд после потери решают всё"
      },
      {
        "uz": "«Bosish yoki tushish»: qabul yomon bo'lsa — bosing, toza bo'lsa — tushing",
        "ru": "«Прессинговать или отойти»: приём плохой — прессинг, чистый — отход"
      }
    ]
  },
  {
    "id": "n94",
    "category": "pro",
    "source": "ip433",
    "title": {
      "uz": "4-3-3: kuchli va zaif tomonlari, uchburchaklar",
      "ru": "4-3-3: сильные и слабые стороны, треугольники"
    },
    "body": {
      "uz": "4-3-3 Mixels va Kroyffdan kelgan, pozitsion o'yinga juda mos: tabiiy uchburchaklar bor, markazda 3 yarim himoyachi (biri chuqur pleymeyker), qanot hujumchilari maydonni cho'zadi, 9-raqam — hujum markazi. Hujumda 2-3-5 ga, past blokda himoyada 4-4-2 ga o'tadi. Kuchli: moslashuvchan, markaz nazorati, qanot o'yini, muvozanat. Zaif: yuqori texnika talab qiladi, qanot o'yinchilariga og'ir, qanot qaytmasa chetki himoyachi 2×1 da qoladi, yarim himoyachilar qaytmasa — qarshi hujum. «Tekis 4-4-2 bilan ustun futbol o'ynab bo'lmaydi: uchburchaklar yo'qoladi» (Kroyff).",
      "ru": "4-3-3 пришла от Михелса и Кройфа и отлично подходит позиционной игре: в ней есть естественные треугольники, 3 полузащитника в центре (один — глубокий плеймейкер), вингеры растягивают поле, 9-й — центр атаки. В атаке переходит в 2-3-5, в низком блоке в обороне — в 4-4-2. Сильные стороны: гибкость, контроль центра, игра флангами, баланс. Слабые: требует высокой техники, тяжело вингерам, вингер не вернулся — крайний защитник остаётся 2×1, полузащитники не вернулись — контратака. «С плоской 4-4-2 доминировать нельзя: исчезают треугольники» (Кройф)."
    },
    "cues": [
      {
        "uz": "Har o'yinchida kamida 2 ta pas varianti — uchburchak",
        "ru": "У каждого игрока минимум 2 варианта паса — треугольник"
      },
      {
        "uz": "4-2-3-1 ga qarshi yolg'iz 6-raqam qiynaladi — qanotlardan foydalaning",
        "ru": "Против 4-2-3-1 одинокому 6-му тяжело — используйте фланги"
      }
    ]
  },
  {
    "id": "n95",
    "category": "pro",
    "source": "ip433",
    "title": {
      "uz": "O'yin modeli va raqib tahlili",
      "ru": "Модель игры и анализ соперника"
    },
    "body": {
      "uz": "O'yin 4 bosqichdan iborat: hujum, himoyaga o'tish, himoya, hujumga o'tish. Har biriga qoidalar kerak (o'yin modeli). Masalan: hujumda orqadan boshlash, bosimni chaqirish, uchburchaklar, past blokka qarshi 2-3-5; himoyaga o'tishda raqib yarmida 5 soniya kontrpressing, bo'lmasa shaklga qaytish; hujumga o'tishda darhol vertikal, zigzag, markaz orqali, to'p egasi avval himoyachini o'ziga tortadi; himoyada markazni yopib, 4-4-2 o'rta/past blok, zonal himoya. Raqib tahlili: gollar va assistlar qayerdan, egalik zonalari, o'rtacha joylashuv, xatolar, havoda kurash, oshirmalar va zarbalar qayerdan, xG.",
      "ru": "Игра состоит из 4 фаз: атака, переход в оборону, оборона, переход в атаку. Для каждой нужны правила (модель игры). Например: в атаке розыгрыш от ворот, приглашение прессинга, треугольники, 2-3-5 против низкого блока; при переходе в оборону — 5 секунд контрпрессинга на чужой половине, иначе возврат в построение; при переходе в атаку — сразу вертикаль, зигзаг, через центр, владеющий сначала привязывает защитника; в обороне — закрыть центр, 4-4-2 в среднем/низком блоке, зональная оборона. Анализ соперника: откуда голы и голевые передачи, зоны владения, средние позиции, ошибки, верховая борьба, откуда подачи и удары, xG."
    },
    "cues": [
      {
        "uz": "Raqibning 3–4 so'nggi o'yinini ko'ring",
        "ru": "Смотрите 3–4 последних матча соперника"
      },
      {
        "uz": "Tanaffusda o'yinchini jamoa oldida emas, yakkama-yakka tanqid qiling",
        "ru": "В перерыве критикуйте игрока лично, а не перед командой"
      }
    ]
  },
  {
    "id": "n96",
    "category": "pro",
    "source": "deZerbi",
    "title": {
      "uz": "De Dzerbi: vaqt ustasi — 3 ta tayanch",
      "ru": "Де Дзерби: мастер тайминга — 3 опоры"
    },
    "body": {
      "uz": "«Eng muhim tamoyil — o'yinni boshqarish. Bunga bilim, vaziyatni o'qish va tanlov orqali erishiladi» (De Dzerbi). 1) To'p egaligini nazorat qilish: joyni oqilona egallash, qisqa paslar va uchinchi o'yinchi kombinatsiyalari, qachon pas berish va qachon to'p bilan oldinga yurishni bilish. 2) Vaqtni boshqarish: qachon to'pni ushlab turish (hatto to'xtatish), qachon tezlashishni raqib emas, jamoa hal qiladi. Raqib sabri tugab bosimga chiqadi — shaklini buzadi, shu payt vertikal kombinatsiyalar boshlanadi. 3) Jamoaviy birlik: murabbiy mashqlarda o'zi qatnashib, g'oyasini o'yinchilarga yetkazadi.",
      "ru": "«Самый важный принцип — командовать игрой, контролировать её. Это достигается знанием, чтением ситуаций и выбором» (Де Дзерби). 1) Контроль владения: рациональная расстановка, короткие передачи и комбинации с третьим, понимание, когда отдать, а когда идти с мячом. 2) Управление временем: когда держать мяч (даже останавливать), а когда ускоряться, решает команда, а не соперник. У соперника кончается терпение, он выходит в прессинг и ломает форму — в этот момент начинаются вертикальные комбинации. 3) Коллективное единство: тренер сам участвует в упражнениях и передаёт идею игрокам."
    },
    "cues": [
      {
        "uz": "Ritmni almashtiring: sekin aylantirish — keyin keskin tezlashish",
        "ru": "Меняйте ритм: медленная циркуляция — затем резкое ускорение"
      },
      {
        "uz": "Bosimni chaqirish va o'yin naqshlarini avtomatlashtirish — bir-biriga bog'liq",
        "ru": "Приглашение прессинга и автоматизация схем связаны между собой"
      },
      {
        "uz": "To'p yo'qotilganda — shaxsiy yuqori pressing",
        "ru": "При потере — персональный высокий прессинг"
      }
    ]
  },
  {
    "id": "n97",
    "category": "pro",
    "source": "deZerbi",
    "title": {
      "uz": "Uchinchi o'yinchi: eng muhim tamoyil",
      "ru": "Третий игрок: самый важный принцип"
    },
    "body": {
      "uz": "«Uchinchi o'yinchini himoya qilib bo'lmaydi» (Gvardiola). Uchinchi o'yinchi — ikki sherik o'rtasida o'ynalgan to'pni ulardan keyin qabul qiluvchi. U himoyachini qiyin tanlov oldiga qo'yadi: chiqish yoki chiziqda qolish. Uch xil tez-tez uchraydigan naqsh: 1) markaziy himoyachi tayanchga beradi, u bosim ostida burila olmaydi va ikkinchi markaziy himoyachiga beradi — uning joyi bor va yuzi o'yinga qaragan; 2) xuddi shunday, lekin ikkinchi tayanchga; 3) markaziy himoyachi hujumchiga beradi, u burila olmay tayanchga qaytaradi. Jamoa ikki qadam oldinga — birinchi pas haqida emas, ikkinchisi haqida o'ylaydi.",
      "ru": "«Третьего игрока невозможно защитить» (Гвардиола). Третий — тот, кто получает мяч после передачи между двумя партнёрами. Он ставит защитника перед трудным выбором: выйти или держать линию. Три частые схемы: 1) центральный отдаёт опорному, тот под давлением не может развернуться и отдаёт второму центральному — у того есть место и он лицом к игре; 2) так же, но на второго опорного; 3) центральный отдаёт нападающему, тот не может развернуться и скидывает опорному. Команда думает на два хода вперёд — о втором пасе, а не о первом."
    },
    "cues": [
      {
        "uz": "Har bir o'yinchi rollarni bilsin: birinchi, ikkinchi va uchinchi",
        "ru": "Каждый знает роли: первый, второй и третий"
      },
      {
        "uz": "Birinchi teginish shunday bo'lsinki, ikkinchisi uchinchi o'yinchiga hal qiluvchi pas bo'lsin",
        "ru": "Первое касание такое, чтобы второе стало решающим пасом третьему"
      },
      {
        "uz": "Rondoni «faqat uchinchi o'yinchiga pas» sharti bilan murakkablashtiring",
        "ru": "Усложняйте рондо условием «пас только третьему»"
      }
    ]
  },
  {
    "id": "n98",
    "category": "pro",
    "source": "deZerbi",
    "title": {
      "uz": "«Quti», «qum soati» va «S-kombinatsiya»",
      "ru": "«Коробка», «песочные часы» и «S-комбинация»"
    },
    "body": {
      "uz": "Asosiy shakl 4-2-3-1, o'yin qurishda 2-4-2-2: chetki himoyachilar baland, qanot o'yinchilari yarim qanotlarga kiradi. «Quti» — 2 markaziy himoyachi va 2 tayanch: avval markaz orqali; raqib markazni yopsa — chetdan aylanib; bosimni chaqirish uchun orqaga pas; bosim kelayotgan tomonga o'ynash. 2 hujumkor yarim himoyachi qo'shilsa «qum soati» bo'ladi: tayanchlar turli balandlikda turadi. «S-kombinatsiya»: markaziy himoyachi — birinchi tayanch — ikkinchi tayanch — hujumkor yarim himoyachi, to'p yo'li «S» harfiga o'xshaydi. Chetki himoyachilar qo'shilsa, qanotlarda ikki «olmos» hosil bo'ladi.",
      "ru": "Базовая схема 4-2-3-1, в построении 2-4-2-2: крайние защитники высоко, вингеры уходят в полуфланги. «Коробка» — 2 центральных и 2 опорных: сначала через центр; если соперник закрыл центр — в обход; пас назад, чтобы пригласить прессинг; игра в сторону, откуда идёт давление. С 2 атакующими полузащитниками получаются «песочные часы»: опорные стоят на разной высоте. «S-комбинация»: центральный — первый опорный — второй опорный — атакующий полузащитник, путь мяча похож на «S». С подключением крайних на флангах образуются два «ромба»."
    },
    "cues": [
      {
        "uz": "Tayanchlar hech qachon bir chiziqda turmasin",
        "ru": "Опорные никогда не стоят в одну линию"
      },
      {
        "uz": "Markaz tiqilinch bo'lsa — qanotdagi «olmos» orqali",
        "ru": "Центр забит — через «ромб» на фланге"
      },
      {
        "uz": "Bosim kelayotgan tomonga o'ynash raqibning inersiyasidan foydalanadi",
        "ru": "Игра в сторону давления использует инерцию соперника"
      }
    ]
  },
  {
    "id": "n99",
    "category": "pro",
    "source": "deZerbi",
    "title": {
      "uz": "Sun'iy o'tishlar: bosimni chaqirib, qarshi hujum qilish",
      "ru": "Искусственные переходы: пригласить прессинг и контратаковать"
    },
    "body": {
      "uz": "De Dzerbi 6 ta maydon o'yinchisini (4 himoyachi va 2 tayanch) darvozabon bilan chuqurda to'p ushlashga qo'yadi — odatda son ustunligi bo'ladi. 4 hujumchi baland turib, vertikal joy yaratadi. To'p raqibni bosimga chorlaydigan qilib aylantiriladi. Raqib 6 kishi bilan bossa, raqib yarmida 4×4 vaziyati paydo bo'ladi: vertikal paslar va tez hujum. Shuning uchun Braytonning ko'p hujumlari qarshi hujumga o'xshaydi. «To'p qanchalik tez oldinga borsa, shunchalik tez qaytadi» — bu xavf ongli ravishda qabul qilinadi.",
      "ru": "Де Дзерби ставит 6 полевых (4 защитника и 2 опорных) держать мяч в глубине вместе с вратарём — обычно это даёт численное превосходство. 4 атакующих остаются высоко и создают пространство по вертикали. Мяч катают так, чтобы пригласить соперника в прессинг. Если соперник прессингует шестью, на его половине возникает 4×4: вертикальные передачи и быстрая атака. Поэтому многие атаки «Брайтона» похожи на контратаки. «Чем быстрее мяч идёт вперёд, тем быстрее он возвращается» — этот риск принимается сознательно."
    },
    "cues": [
      {
        "uz": "Raqib bosimga chiqdi — darhol vertikal, o'ylanmasdan",
        "ru": "Соперник вышел в прессинг — сразу вертикаль, без раздумий"
      },
      {
        "uz": "Oldingi to'rtlik doim chuqurlikni ushlab tursin",
        "ru": "Передняя четвёрка всегда держит глубину"
      },
      {
        "uz": "O'rta blokka qarshi 2-4-4: «ikki quti» va minimal kenglik; past blokka qarshi 2-3-5, keyin 3-1-6",
        "ru": "Против среднего блока 2-4-4: «двойная коробка» и минимальная ширина; против низкого 2-3-5, затем 3-1-6"
      }
    ]
  },
  {
    "id": "n100",
    "category": "pro",
    "source": "artDef",
    "title": {
      "uz": "Himoyaning 5 tamoyili va blok balandligi",
      "ru": "5 принципов обороны и высота блока"
    },
    "body": {
      "uz": "1) Bosim: to'p yo'qotilgan zahoti eng yaqin o'yinchi to'pni qaytarishga yoki bosishga harakat qiladi; bo'lmasa — orqaga chekinib, hujumni sekinlashtiradi. 2) Sug'urta: bosayotgan sherik ortida darhol tashkil bo'lish. 3) Muvozanat: to'pdan uzoqdagilar markazdagi muhim joylarni yopadi. 4) Ixchamlik: markaz orqali darvoza tomonga qaytish, raqibga vaqt va joy bermaslik. 5) Nazorat va sabr: to'pni olishga ishonch bo'lmaguncha shoshilib qo'yilmaydi. Sakkining qoidasi: kuchsizroq raqibga qarshi — yuqori blok, teng raqibga — o'rta blok, kuchli raqibga — past blok.",
      "ru": "1) Давление: сразу после потери ближайший игрок пытается вернуть мяч или давит на него; не вышло — отходит и задерживает атаку. 2) Страховка: мгновенная организация за спиной давящего партнёра. 3) Баланс: игроки вдали от мяча закрывают важные зоны в центре. 4) Компактность: отход к своим воротам через центр, у соперника нет времени и места. 5) Контроль и сдержанность: в отбор не идут, пока не уверены, что выиграют мяч. Правило Сакки: против слабого соперника — высокий блок, против равного — средний, против сильного — низкий."
    },
    "cues": [
      {
        "uz": "Yuqori blok — «yuqori xavf, yuqori mukofot»: ko'p energiya va himoya ortida joy",
        "ru": "Высокий блок — «высокий риск, высокая награда»: много энергии и место за спиной"
      },
      {
        "uz": "O'rta blok — muvozanat, lekin bir kishi shaklni buzsa, butun blok buziladi",
        "ru": "Средний блок — баланс, но один нарушил форму — разрушен весь блок"
      },
      {
        "uz": "Past blokda darvozabonning o'yini hal qiluvchi",
        "ru": "В низком блоке игра вратаря решающая"
      }
    ]
  },
  {
    "id": "n101",
    "category": "pro",
    "source": "artDef",
    "title": {
      "uz": "Pressing: 6 ta tamoyil, signallar va tuzoqlar",
      "ru": "Прессинг: 6 принципов, сигналы и ловушки"
    },
    "body": {
      "uz": "Tamoyillar: vaqt (to'p yo'qotilgan zahoti), tezlik va jadallik, birdamlik (kim bosadi, kim sug'urtalaydi), aniq ko'rsatma, ixchamlik (eni va bo'yiga), muvozanat (qachon bosishni to'xtatib shaklga qaytish). Umumiy signallar: qattiq yoki sakrab kelgan to'p, yomon pas va qabul (o'ng oyoqli o'yinchi chap bilan oladi, orqaga burilib oladi), past qarab turgan o'yinchi, yomon nazorat, kelishmovchilik. Vaziyat signallari: oxirgi uchdan birda yo'qotish, chetki himoyachiga pas (chiziq uning joyini kamaytiradi), «zaif bo'g'in»ni bosish. Klopp tuzog'i: hujumchilar baland turib to'pni chetga yo'naltiradi va markazda «bo'sh» variant ko'rsatib, u yerda ilib oladi. Gvardiola Barselonada 6 soniya kontrpressing qilardi.",
      "ru": "Принципы: время (сразу после потери), скорость и интенсивность, слаженность (кто давит, кто страхует), конкретные указания, компактность (по ширине и глубине), баланс (когда прекратить прессинг и вернуться в форму). Общие сигналы: сильный или прыгающий мяч, плохой пас и приём (правша принимает левой, принимает спиной), игрок смотрит вниз, плохой контроль, несогласованность. Ситуационные: потеря в последней трети, пас на крайнего защитника (бровка сужает его пространство), прессинг «слабого звена». Ловушка Клоппа: нападающие стоят высоко, уводят мяч к флангу и показывают «свободный» вариант в центре, где мяч и перехватывают. Гвардиола в «Барселоне» прессинговал 6 секунд после потери."
    },
    "cues": [
      {
        "uz": "Bosim uchun yetarli odam bo'lmasa — ixcham shaklda qolgan yaxshi",
        "ru": "Не хватает людей для прессинга — лучше остаться в компактной форме"
      },
      {
        "uz": "Butun o'yin davomida yuqori jadallikda bosib bo'lmaydi: qachon bosishni boshqaring",
        "ru": "Весь матч на максимуме прессинговать нельзя: управляйте моментами"
      },
      {
        "uz": "Pressingni har mashg'ulotda takrorlang — moslashishga vaqt kerak",
        "ru": "Повторяйте прессинг на каждой тренировке — нужна адаптация"
      }
    ]
  },
  {
    "id": "n102",
    "category": "pro",
    "source": "artDef",
    "title": {
      "uz": "Ixchamlik: to'pga yoki joyga yo'naltirilgan",
      "ru": "Компактность: от мяча или от пространства"
    },
    "body": {
      "uz": "«Gap himoya mahoratida emas — siz himoya qilayotgan joyda» (Kroyff). Ixchamlik — sheriklar orasidagi optimal masofa va raqib hamda to'pga yetib borish imkoni. To'pga yo'naltirilgan: jamoa to'p tomonga to'planib, o'sha tomonda ortiqcha yuklaydi — tez diagonal pasga zaif, lekin tor joyda to'p olish oson; ko'pincha «kichik» jamoalar qo'llaydi. Joyga yo'naltirilgan: har kim o'z zonasini boshqaradi, markaz yopiladi, qanotlar bo'sh qoldiriladi — raqibning qanotga paslari pressing signali bo'ladi. Ixcham bo'lmaslik chiziqlar orasida bo'shliq ochadi, ayniqsa o'tishlarda. Sakki himoya va hujum chiziqlari orasini 25 m dan oshirmasdi.",
      "ru": "«Дело не в мастерстве защиты, а в пространстве, которое защищаешь» (Кройф). Компактность — оптимальные дистанции между партнёрами и доступ к сопернику и мячу. От мяча: команда собирается к мячу и перегружает эту сторону — уязвима к быстрой диагонали, зато отбор в тесноте легче; чаще применяют «небольшие» команды. От пространства: каждый контролирует свою зону, центр закрыт, фланги оставлены — передачи соперника на фланг становятся сигналом к прессингу. Некомпактность открывает разрывы между линиями, особенно в переходах. Сакки требовал не более 25 м между линиями обороны и атаки."
    },
    "cues": [
      {
        "uz": "Vertikal ixchamlik gorizontalsiz ma'nosiz va aksincha",
        "ru": "Вертикальная компактность бессмысленна без горизонтальной и наоборот"
      },
      {
        "uz": "Eng qimmat zona — markaz va yarim qanotlar",
        "ru": "Самая ценная зона — центр и полуфланги"
      },
      {
        "uz": "O'tishda blokni tez tiklang — kechikish chiziqlar orasini ochadi",
        "ru": "В переходе быстро восстанавливайте блок — опоздание раскрывает промежутки"
      }
    ]
  },
  {
    "id": "n103",
    "category": "pro",
    "source": "artDef",
    "title": {
      "uz": "Oshirma va burchak to'plarini himoya qilish",
      "ru": "Защита от навесов и угловых"
    },
    "body": {
      "uz": "Oshirmani himoya qilishning eng yaxshi yo'li — unga yo'l qo'ymaslik: qanotda 2×1 yoki yaxshi 1×1 himoya. 3+1 tuzilmasi: darvozabon olti metrlik maydonni boshqaradi, uch himoyachi darvoza oldi xavfli zonasida hujumchi va darvoza orasida (ichki chiziqda) turadi, tayanch 11 metrlik nuqta atrofini yopadi. Burchakda 3 usul: zonal (himoyachi doim to'pga hujum qilishga tayyor, to'silmaydi, lekin hujumchi yugurib kelib ustunlik oladi, ko'p mashq va muloqot talab qiladi); shaxsiy (vazifalar aniq, tayyorgarlik kam, lekin himoyachini to'sish va penalti xavfi); aralash (zonal + 3–4 eng yaxshi himoyachi xavfli hujumchilarni shaxsan qo'riqlaydi).",
      "ru": "Лучший способ защиты от навеса — не дать его сделать: 2×1 на фланге или хорошая оборона 1×1. Структура 3+1: вратарь командует вратарской площадью, трое защитников в опасной зоне у ворот стоят между нападающим и воротами (по внутренней линии), опорный закрывает район 11-метровой отметки. На угловых 3 способа: зональный (защитник всегда готов атаковать мяч, его не заблокируют, но нападающий получает разбег, нужно много тренировок и общения); персональный (роли ясны, мало подготовки, но защитника блокируют и есть риск пенальти); смешанный (зона + 3–4 лучших защитника персонально опекают самых опасных)."
    },
    "cues": [
      {
        "uz": "Tozalashda to'pga toza zarba bering, xavfli zonadan uzoqqa",
        "ru": "При выносе — чистый удар по мячу, подальше от опасной зоны"
      },
      {
        "uz": "Birinchi va ikkinchi to'p uchun kurashga tayyor bo'ling",
        "ru": "Будьте готовы бороться за первый и второй мяч"
      },
      {
        "uz": "Burchak tizimini jamoaning o'yinchilariga qarab tanlang",
        "ru": "Систему на угловых подбирайте под своих игроков"
      }
    ]
  },
  {
    "id": "n104",
    "category": "pro",
    "source": "vert4231",
    "title": {
      "uz": "Vertikal o'yin uzun to'p emas (Hansi Flik)",
      "ru": "Вертикальная игра — не длинный мяч (Ханси Флик)"
    },
    "body": {
      "uz": "«Menga Kroyff falsafasi yoqadi, lekin futbol gol urish haqida, shuning uchun hujumda to'g'ridanroq bo'lishimiz kerak» (Flik). To'g'ridan-to'g'ri o'yin yarim himoyani uzun havo paslari bilan chetlab o'tadi. Vertikal o'yin esa yerdan aniq paslar va kelishilgan harakat bilan oldinga tez harakatlanadi: bir teginishli qaytarishlar, uchinchi o'yinchi, devor paslar. Maqsad — kam pas bilan chiziqlarni raqib qayta tiklanmasdan yorish. Unga yuqori pressing, kontrpressing va qarshi hujum hamda o'tishlardagi tezkor fikrlash qo'shiladi. Flik Bavariya bilan 2020 yilda 6 ta kubok yutgan.",
      "ru": "«Мне нравится философия Кройфа, но футбол — это голы, поэтому в атаке нужно быть прямее» (Флик). Прямая игра обходит полузащиту длинными верховыми передачами. Вертикальная игра быстро продвигается вперёд точными передачами по земле и согласованным движением: скидки в одно касание, третий игрок, стенки. Цель — малым числом передач пройти линии, пока соперник не перестроился. К этому добавляются высокий прессинг, контрпрессинг и контратака, а также быстрота мышления в переходах. Флик с «Баварией» в 2020 году выиграл 6 трофеев."
    },
    "cues": [
      {
        "uz": "Ko'ndalang aylantirish o'rniga — sinxron harakat bilan yo'l oching",
        "ru": "Вместо поперечной циркуляции — открывайте путь синхронным движением"
      },
      {
        "uz": "Vertikal pog'onalash: o'yinchilar turli chiziqlarda — pas yo'llari ochiladi",
        "ru": "Вертикальная лесенка: игроки на разных линиях — открываются линии передач"
      },
      {
        "uz": "Pozitsion ustunlikni tezlik ustunligiga aylantiring",
        "ru": "Превращайте позиционное превосходство в динамическое"
      }
    ]
  },
  {
    "id": "n105",
    "category": "pro",
    "source": "vert4231",
    "title": {
      "uz": "10 soniya qoidasi va differensial mashg'ulot",
      "ru": "Правило 10 секунд и дифференциальная тренировка"
    },
    "body": {
      "uz": "Qarshi hujum gollarining ko'pi to'p olingandan keyin 10–15 soniyada uriladi; to'pni yo'qotgan jamoa esa birinchi 5–10 soniyada eng zaif. Rangnikning qoidasi: yo'qotgandan keyin 5–6 soniya to'liq jadallikda kontrpressing, bo'lmasa — ixcham himoya shakliga. U mashg'ulotda chiqillab turgan soatdan foydalangan. «O'yin tezligini oshirmoqchi bo'lsangiz, tez oyoq emas, tez aql rivojlantiring» (Rangnik). Usullar: tor joyda kichik o'yinlar, differensial mashg'ulot (maydon o'lchami, qoidalar, sonlar, to'p turi va kutilmagan signallar doim o'zgaradi), video bo'yicha «keyin nima bo'ladi?» savollari, signallarni (yomon teginish, orqaga pas) tanish.",
      "ru": "Большинство голов с контратак забивают в первые 10–15 секунд после отбора; потерявшая мяч команда наиболее уязвима в первые 5–10 секунд. Правило Рангника: после потери 5–6 секунд контрпрессинга на полной интенсивности, не вышло — в компактную оборону. Он использовал на тренировках тикающие часы. «Хотите ускорить игру — развивайте быстрые головы, а не быстрые ноги» (Рангник). Методы: малые игры в тесноте, дифференциальная тренировка (размеры поля, правила, количество игроков, тип мяча и неожиданные сигналы постоянно меняются), видео с вопросом «что будет дальше?», распознавание сигналов (плохое касание, пас назад)."
    },
    "cues": [
      {
        "uz": "Mashqda vaqt chegarasini qo'ying: 5, 8, 10 soniya",
        "ru": "Ставьте ограничение по времени: 5, 8, 10 секунд"
      },
      {
        "uz": "«Joyni toraytiramiz — qaror tezlashadi» (Tuxel)",
        "ru": "«Сужаем пространство — решения ускоряются» (Тухель)"
      },
      {
        "uz": "Bir xil mashqni takrorlamang — har safar bitta qoidani o'zgartiring",
        "ru": "Не повторяйте одно и то же — каждый раз меняйте одно правило"
      }
    ]
  },
  {
    "id": "n106",
    "category": "pro",
    "source": "vert4231",
    "title": {
      "uz": "Flikning 4-2-3-1: o'yin qurish, pressing va qarshi hujum",
      "ru": "4-2-3-1 Флика: построение, прессинг и контратака"
    },
    "body": {
      "uz": "Yuqori pressingga qarshi 2-4-4: 2 markaziy himoyachi chuqurda, chetki himoyachilar erta baland va keng, tayanchlar turli balandlikda, darvozabon qo'shimcha o'yinchi. Raqib markazni bossa — chetki himoyachilar orqali; eniga cho'zilsa — markazdan vertikal pas. Past blokka qarshi assimetrik 2-3-5: oldinda 5 kishi erkin almashadi. Yuqori pressing: hujumchi va hujumkor yarim himoyachi markazni yopadi, qanot o'yinchilari markaziy himoyachilar va darvozabonni yoysimon yugurish bilan bosadi; to'p chetga borsa, chetki himoyachi 20–30 m oldinga chiqadi, markaziy himoyachi uning o'rnini yopadi. Qarshi hujum markaz orqali: to'p egasi eng yaqin markaziy himoyachiga yugurib, uni «qotiradi», keyin pas.",
      "ru": "Против высокого прессинга 2-4-4: 2 центральных в глубине, крайние рано высоко и широко, опорные на разной высоте, вратарь — лишний игрок. Соперник давит в центре — через крайних; растянулся по ширине — вертикальный пас через центр. Против низкого блока асимметричная 2-3-5: впереди 5 игроков свободно меняются. Высокий прессинг: нападающий и атакующий полузащитник закрывают центр, вингеры давят на центральных и вратаря бегом по дуге; мяч ушёл на фланг — крайний защитник выходит на 20–30 м вперёд, центральный закрывает его место. Контратака через центр: владеющий бежит на ближайшего центрального, «замораживает» его, затем пас."
    },
    "cues": [
      {
        "uz": "4-2-3-1 da markazda 5 kishi: tez vertikal kombinatsiyalar uchun tayyor uchburchak",
        "ru": "В 4-2-3-1 в центре 5 игроков: готовый треугольник для быстрых вертикальных комбинаций"
      },
      {
        "uz": "To'psiz — 4-4-2: 10-raqam hujumchi yoniga chiqadi, qanotlar tushadi",
        "ru": "Без мяча — 4-4-2: 10-й выходит к нападающему, вингеры опускаются"
      },
      {
        "uz": "Qarshi hujumda pasni juda erta ham, juda kech ham bermang",
        "ru": "В контратаке не отдавайте ни слишком рано, ни слишком поздно"
      }
    ]
  },
  {
    "id": "n107",
    "category": "physical",
    "source": "verheijen",
    "title": {
      "uz": "Fitnes futbol tilida: Verheyenning 6 haftalik sikli",
      "ru": "Фитнес на футбольном языке: 6-недельный цикл Верхейена"
    },
    "body": {
      "uz": "Futbolchiga «chidamlilik» kerak emas, unga 90 daqiqa davomida yuqori sur'atdagi harakatlarni (sprint, start, kurash) sifatini yo'qotmasdan takrorlay olish kerak. Shuning uchun yuklama futbolning o'zi orqali beriladi: kondision o'yinlar. 6 haftalik sikl: 1–2-haftalar katta o'yinlar 11×11/8×8 (masalan, 2 × 12 daqiqa, keyin o'yin uzunligi oshadi), 3–4-haftalar 7×7/5×5 (4 × 4 daqiqa), 5–6-haftalar 4×4/3×3 (2 × 6 × 1 daqiqa, dam qisqaradi). Sprintlar ham shu tartibda: avval portlovchi tayyorlov mashqlari (6 × 60 m 60% dan 10 × 20 m 100% gacha), keyin dam kam qisqa sprintlar (6–10 × 15 m), oxirida dam ko'p start va tezlanish (5/15/25 m). Kitobda har bir mashq turi uchun 21 pog'onali jadval bor: har hafta bir pog'ona.",
      "ru": "Футболисту нужна не «выносливость», а умение повторять высокоинтенсивные действия (спринт, старт, единоборство) все 90 минут без потери качества. Поэтому нагрузка даётся через сам футбол: кондиционные игры. 6-недельный цикл: недели 1–2 — большие игры 11×11/8×8 (например, 2 × 12 мин, затем длина игры растёт), 3–4 — 7×7/5×5 (4 × 4 мин), 5–6 — 4×4/3×3 (2 × 6 × 1 мин, отдых сокращается). Спринты в том же порядке: сначала взрывные подготовительные упражнения (от 6 × 60 м на 60 % до 10 × 20 м на 100 %), затем короткие спринты с минимальным отдыхом (6–10 × 15 м), в конце старт и ускорение с максимальным отдыхом (5/15/25 м). В книге для каждого вида есть таблица из 21 ступени: одна ступень в неделю."
    },
    "cues": [
      {
        "uz": "Fitnes haqida murabbiy va o'yinchi bir tilda — futbol tilida gaplashsin",
        "ru": "О фитнесе тренер и игрок говорят на одном языке — футбольном"
      },
      {
        "uz": "Yuklamani pog'onama-pog'ona oshiring, pog'onadan sakramang",
        "ru": "Повышайте нагрузку по ступеням, не перескакивайте"
      },
      {
        "uz": "Kichik o'yinlarda dam muhim: dam kam bo'lsa — chidamlilik, ko'p bo'lsa — tezlik",
        "ru": "В малых играх важен отдых: мало отдыха — выносливость, много — скорость"
      },
      {
        "uz": "Yangi sikl oldingisidan yuqoriroq pog'onadan boshlanadi",
        "ru": "Новый цикл начинается со ступени выше предыдущего"
      }
    ]
  },
  {
    "id": "n108",
    "category": "physical",
    "source": "verheijen",
    "title": {
      "uz": "Haftalik reja: haftada 1 va 2 o'yin",
      "ru": "Недельный план: 1 и 2 игры в неделю"
    },
    "body": {
      "uz": "Haftada bitta o'yin (shanba): dushanba tiklanish mashg'uloti, seshanba kondision mashg'ulot (portlovchi mashqlar yoki sprintlar + kondision o'yinlar), payshanba oddiy mashg'ulot, shanba o'yin. Haftada ikkita o'yin: kondision kun o'yinlar orasidagi eng uzun tanaffusga qo'yiladi; o'yindan keyingi kun — tiklanish yoki dam, o'yin oldidan — yuklamasi kam o'yinlar (masalan, 7×7/5×5: 4 × 2 daqiqa, 4×4/3×3: 6 × 1 daqiqa, orasida 2 daqiqa dam). Shunday qilib futbolchi o'yinga tetik chiqadi, jismoniy ko'rsatkichlari esa mavsum davomida o'sib boradi.",
      "ru": "Одна игра в неделю (суббота): понедельник — восстановительная тренировка, вторник — кондиционная (взрывные упражнения или спринты + кондиционные игры), четверг — обычная тренировка, суббота — игра. Две игры в неделю: кондиционный день ставится в самый длинный промежуток между матчами; на следующий день после игры — восстановление или выходной, перед игрой — игры с недогрузкой (например, 7×7/5×5: 4 × 2 мин, 4×4/3×3: 6 × 1 мин, отдых 2 мин). Так игрок выходит на матч свежим, а физические показатели растут весь сезон."
    },
    "cues": [
      {
        "uz": "O'yindan keyingi kun — faqat tiklanish",
        "ru": "День после игры — только восстановление"
      },
      {
        "uz": "Kondision kunni o'yindan uzoqroq qo'ying",
        "ru": "Ставьте кондиционный день подальше от матча"
      },
      {
        "uz": "O'yin oldidan qisqa, yengil o'yinlar — tetiklik uchun",
        "ru": "Перед игрой — короткие лёгкие игры для свежести"
      }
    ]
  },
  {
    "id": "n109",
    "category": "method",
    "source": "tactPer",
    "title": {
      "uz": "Taktik periodizatsiya: o'yin modeli hamma narsani belgilaydi",
      "ru": "Тактическая периодизация: модель игры определяет всё"
    },
    "body": {
      "uz": "Bu yondashuvda mashg'ulot markazida jismoniy sifat emas, jamoaning o'yin modeli turadi: qanday hujum qilamiz, qanday himoyalanamiz, to'p yo'qotilganda va olinganda nima qilamiz (o'yinning 4 fazasi). Asosiy tamoyillar: 1) Spetsifiklik — har bir mashq o'yin tamoyillarimizni aks ettiradi. 2) Moyilliklar — mashq shunday tuziladiki, kerakli harakat ko'p marta takrorlanadi. 3) Tizimli takrorlash — qaror avtomatizmga aylanguncha. 4) Murakkab progressiya — tamoyillar muhimlik tartibida, oddiydan murakkabga. 5) Taktik charchoq va diqqat — diqqat talab qiladigan ish ham yuklama, uni hafta davomida boshqarish kerak. 6) Ko'rsatkichlarni barqarorlashtirish — har hafta bir xil tuzilma (gorizontal almashinuv), mavsum davomida cho'qqi emas, barqaror forma.",
      "ru": "В этом подходе в центре тренировки не физическое качество, а модель игры команды: как атакуем, как обороняемся, что делаем при потере и отборе мяча (4 фазы игры). Основные принципы: 1) Специфичность — каждое упражнение отражает наши принципы игры. 2) Склонности — упражнение строится так, чтобы нужное действие повторялось много раз. 3) Систематическое повторение — пока решение не станет автоматическим. 4) Комплексная прогрессия — принципы по порядку важности, от простого к сложному. 5) Тактическая усталость и концентрация — работа, требующая внимания, тоже нагрузка, ею управляют в течение недели. 6) Стабилизация показателей — каждую неделю одна структура (горизонтальное чередование), стабильная форма весь сезон, а не пики."
    },
    "cues": [
      {
        "uz": "Har bir mashqdan oldin so'rang: bu bizning o'yinimizga qanday yordam beradi?",
        "ru": "Перед каждым упражнением спросите: как оно помогает нашей игре?"
      },
      {
        "uz": "Tamoyil → kichik tamoyil → kichik-kichik tamoyil: katta g'oyani bo'laklarga bo'ling",
        "ru": "Принцип → подпринцип → под-подпринцип: дробите большую идею на части"
      },
      {
        "uz": "Diqqat ham charchaydi: eng murakkab mashqni hafta o'rtasiga qo'ying",
        "ru": "Внимание тоже устаёт: самое сложное упражнение ставьте в середину недели"
      }
    ]
  },
  {
    "id": "n110",
    "category": "method",
    "source": "tactPer",
    "title": {
      "uz": "Morfotsikl: haftada bitta o'yin bo'lganda hafta tuzilmasi",
      "ru": "Морфоцикл: структура недели при одной игре"
    },
    "body": {
      "uz": "Yakshanba — o'yin. Dushanba — dam (passiv tiklanish). Seshanba — faol tiklanish: katta maydon, qisqa takrorlar (30 s – 3 daqiqa), ko'p tanaffus, o'tgan o'yin tahlili va keyingi raqibga tayyorgarlik. Chorshanba — o'rta daraja: kichik tamoyillar, chiziqlar ichida va chiziqlar orasidagi o'zaro harakat (kitobda — «texnik kuch»). Payshanba — eng yuqori daraja: asosiy tamoyillar, butun jamoa, katta maydon va uzoq takrorlar («chidamlilik»). Juma — past daraja: kichik-kichik tamoyillar, qisqa va tez, ko'p tanaffus («o'yin tezligi»). Shanba — o'yin oldi faollashuvi: strategiya, standart holatlar, yengil yuklama. Murakkablik va taktik charchoq payshanba kuni eng yuqori bo'ladi, keyin kamayadi — jamoa o'yinga to'liq tiklangan holda chiqadi.",
      "ru": "Воскресенье — игра. Понедельник — выходной (пассивное восстановление). Вторник — активное восстановление: большая площадь, короткие повторения (30 с – 3 мин), частые паузы, разбор прошедшей игры и подготовка к следующему сопернику. Среда — средний уровень: подпринципы, взаимодействия внутри линий и между линиями (в книге — «техническая сила»). Четверг — высший уровень: основные принципы, вся команда, большая площадь и длинные повторения («выносливость»). Пятница — низкий уровень: под-подпринципы, коротко и быстро, частые паузы («скорость игры»). Суббота — предыгровая активация: стратегия, стандарты, лёгкая нагрузка. Сложность и тактическая усталость максимальны в четверг, затем снижаются — на игру команда выходит восстановленной."
    },
    "cues": [
      {
        "uz": "Hafta tuzilmasini mavsum davomida o'zgartirmang — o'yinchilar unga moslashadi",
        "ru": "Не меняйте структуру недели в течение сезона — игроки к ней адаптируются"
      },
      {
        "uz": "Tiklanish kuni ham taktik bo'lishi mumkin: past sur'at, lekin o'z o'yinimiz",
        "ru": "День восстановления тоже может быть тактическим: низкая интенсивность, но наша игра"
      },
      {
        "uz": "Haftada ikki o'yin bo'lsa: o'yindan keyin faol tiklanish, o'yin oldidan faollashuv, orasida qisqa va tez ish",
        "ru": "При двух играх в неделю: после игры — активное восстановление, перед игрой — активация, между ними короткая быстрая работа"
      }
    ]
  },
  {
    "id": "n111",
    "category": "physical",
    "source": "balans",
    "title": {
      "uz": "Jismoniy va taktik yuklama balansi",
      "ru": "Баланс физической и тактической нагрузки"
    },
    "body": {
      "uz": "«Nimani o'ynasak, shuni mashq qilamiz.» Har bir o'yin harakatida qaror (taktika), texnik harakat, jismoniy harakat va psixologik holat birga keladi, shuning uchun jismoniy tayyorgarlik futbol tayyorgarligini to'ldiradi, uni almashtirmaydi. O'yin modeli har bir pozitsiyaga turli talab qo'yadi (masalan, chetki himoyachi va qanot hujumchisi o'yinda 11–13 km yuguradi, markaziy himoyachi esa taxminan 8,5–9 km). Yuklama ikki xil o'lchanadi: tashqi (masofa, tezlanishlar, sprintlar soni) va ichki (puls, o'yinchining o'z bahosi: RPE shkalasi 0–10, mashg'ulot daqiqasiga ko'paytirilsa — sRPE). Oyoq mushaklari yuklamasini va texnik-aqliy yuklamani alohida so'rash (dRPE) aniqroq natija beradi.",
      "ru": "«Тренируем то, во что играем». В каждом игровом действии вместе идут решение (тактика), техническое действие, движение и психологическое состояние, поэтому физическая подготовка дополняет футбольную, а не заменяет её. Модель игры предъявляет разные требования к позициям (например, крайний защитник и крайний нападающий пробегают за игру 11–13 км, центральный защитник — около 8,5–9 км). Нагрузку измеряют двумя способами: внешняя (дистанция, ускорения, число спринтов) и внутренняя (пульс, оценка игрока: шкала RPE 0–10, умноженная на минуты тренировки, — sRPE). Отдельный опрос о нагрузке на ноги и о технико-когнитивной нагрузке (dRPE) даёт более точную картину."
    },
    "cues": [
      {
        "uz": "Mashg'ulotdan 30 daqiqa keyin har bir o'yinchidan yuklamani 0–10 baholashini so'rang",
        "ru": "Через 30 минут после тренировки попросите каждого оценить нагрузку от 0 до 10"
      },
      {
        "uz": "Maydon kattaligi va o'yinchilar soni bilan yuklamani boshqaring: katta maydon — ko'proq yugurish, kichik — ko'proq yakkama-yakka kurash",
        "ru": "Управляйте нагрузкой через размер поля и число игроков: большое поле — больше бега, малое — больше единоборств"
      },
      {
        "uz": "Pozitsiyaga xos jismoniy ishni ham o'z pozitsiyasidagi futbol orqali bering",
        "ru": "Позиционную физическую работу тоже давайте через футбол на своей позиции"
      }
    ]
  }
];

export const AGE_STAGES: AgeStage[] = [
  {
    "id": "st1",
    "ages": "4–7",
    "title": {
      "uz": "Futbolni sevib qolish",
      "ru": "Влюбиться в футбол"
    },
    "goal": {
      "uz": "Bola har mashg'ulotdan quvonch bilan qaytsin va yana kelishni xohlasin.",
      "ru": "Ребёнок уходит с каждого занятия радостным и хочет прийти снова."
    },
    "profile": [
      {
        "uz": "Diqqat qisqa: bitta topshiriq bir necha daqiqadan ortiq ushlab turmaydi",
        "ru": "Внимание короткое: одно задание держит лишь несколько минут"
      },
      {
        "uz": "Hamma to'p ortidan yuguradi — bu normal, jamoa tushunchasi hali shakllanmagan",
        "ru": "Все бегут за мячом — это нормально, понятие команды ещё не сложилось"
      },
      {
        "uz": "O'yin va tasavvur orqali o'rganadi (ertak, obrazlar)",
        "ru": "Учится через игру и воображение (сказки, образы)"
      }
    ],
    "focus": {
      "technical": [
        {
          "uz": "To'pni his qilish: ko'p teginish, ikki oyoq bilan",
          "ru": "Чувство мяча: много касаний, обеими ногами"
        },
        {
          "uz": "Olib yurish, to'xtatish, darvozaga zarba",
          "ru": "Ведение, остановка, удар по воротам"
        }
      ],
      "tactical": [
        {
          "uz": "Qaysi darvozaga hujum qilamiz, to'pni yo'qotsak — qaytarib olamiz",
          "ru": "Куда атакуем; потеряли мяч — отбираем"
        },
        {
          "uz": "1×1 va kichik o'yinlarda o'zi qaror qilish",
          "ru": "Сам принимает решения в 1×1 и маленьких играх"
        }
      ],
      "physical": [
        {
          "uz": "Asosiy harakatlar: yugurish, sakrash, muvozanat, yo'nalish o'zgartirish",
          "ru": "Базовые движения: бег, прыжки, равновесие, смена направления"
        },
        {
          "uz": "Koordinatsiya o'yinlari (quvlashmachoq, svetofor)",
          "ru": "Игры на координацию (догонялки, «светофор»)"
        }
      ],
      "mental": [
        {
          "uz": "Har bola muvaffaqiyatni his qilsin",
          "ru": "Каждый ребёнок должен почувствовать успех"
        },
        {
          "uz": "Navbat, qoidalar va sherikni hurmat qilishni o'yin orqali o'rgatish",
          "ru": "Через игру учить очереди, правилам, уважению к партнёру"
        }
      ]
    },
    "formats": [
      {
        "uz": "3×3 yoki 4×4, bir nechta kichik maydon bir vaqtda",
        "ru": "3×3 или 4×4, несколько маленьких полей одновременно"
      },
      {
        "uz": "Darvozabonsiz yoki ko'p kichik darvoza bilan boshlang",
        "ru": "Начинайте без вратарей или с несколькими маленькими воротами"
      },
      {
        "uz": "Kichik va yengil to'p (odatda 3-o'lcham)",
        "ru": "Маленький и лёгкий мяч (обычно размер 3)"
      }
    ],
    "session": {
      "uz": "O'yin – Mashq – O'yin: kichik o'yinlar bilan boshlang, keyin bitta ko'nikmani ko'p takrorlang (masalan 2×2), oxirida erkin o'yinda qo'llashsin. Bo'sh turish deyarli bo'lmasin.",
      "ru": "Игра – Упражнение – Игра: начните с маленьких игр, затем много повторений одного навыка (например 2×2), в конце свободная игра, где дети применяют навык. Почти без простоя."
    },
    "coachDo": [
      {
        "uz": "Har bolaga to'p — navbatda turish minimal",
        "ru": "У каждого мяч — минимум ожидания в очереди"
      },
      {
        "uz": "Qisqa gapiring, ko'rsating, maqtang",
        "ru": "Говорите коротко, показывайте, хвалите"
      },
      {
        "uz": "Bolalarga tanlov bering: o'yin qoidasini o'zlari taklif qilsin",
        "ru": "Давайте выбор: пусть сами предлагают правила игры"
      }
    ],
    "coachAvoid": [
      {
        "uz": "Uzun tushuntirish va saflarda kutish",
        "ru": "Долгих объяснений и ожидания в колоннах"
      },
      {
        "uz": "O'yinchini bitta o'ringa qattiq bog'lash va natijaga bosim",
        "ru": "Жёсткой привязки к позициям и давления на результат"
      }
    ],
    "heading": {
      "uz": "Bosh bilan o'ynash o'rgatilmaydi. Faqat yumshoq to'p yoki shar bilan koordinatsiya o'yinlari.",
      "ru": "Игру головой не учат. Только игры на координацию с мягким мячом или шариком."
    },
    "sources": [
      "fifaGrass",
      "fifaPPP",
      "fifaWarm",
      "uefaRules",
      "uefaHead"
    ]
  },
  {
    "id": "st2",
    "ages": "8–11",
    "title": {
      "uz": "Texnikaning oltin yoshi",
      "ru": "Золотой возраст техники"
    },
    "goal": {
      "uz": "To'p bilan ishonchli bo'lish: ko'p teginish, ko'p qaror, ko'p zavq.",
      "ru": "Уверенность с мячом: много касаний, много решений, много удовольствия."
    },
    "profile": [
      {
        "uz": "Yangi harakatlarni tez o'zlashtiradi — texnika uchun eng qulay davr",
        "ru": "Быстро осваивает новые движения — лучший период для техники"
      },
      {
        "uz": "Musobaqani yaxshi ko'radi, o'zini boshqalar bilan solishtira boshlaydi",
        "ru": "Любит соревноваться, начинает сравнивать себя с другими"
      },
      {
        "uz": "Sherik bilan birga o'ynashni tushuna boshlaydi",
        "ru": "Начинает понимать игру вместе с партнёром"
      }
    ],
    "focus": {
      "technical": [
        {
          "uz": "Birinchi teginish, uzatma, olib yurish va aldash, zarba",
          "ru": "Первое касание, передача, ведение и обводка, удар"
        },
        {
          "uz": "Ikkala oyoq, turli yuzalar (ichki, tashqi tomoni, oyoq tagi)",
          "ru": "Обе ноги, разные поверхности (внутренняя, внешняя, подошва)"
        }
      ],
      "tactical": [
        {
          "uz": "Atrofga qarash (skanerlash) va bo'sh joyga ochilish",
          "ru": "Осмотр (сканирование) и открывание в свободную зону"
        },
        {
          "uz": "2×1, 3×2: qachon olib o'tish, qachon uzatish",
          "ru": "2×1, 3×2: когда обыгрывать, когда отдавать"
        },
        {
          "uz": "To'p yo'qolganda darhol qaytarib olish",
          "ru": "Сразу отбирать мяч после потери"
        }
      ],
      "physical": [
        {
          "uz": "Tezkorlik, chaqqonlik, koordinatsiya — to'p bilan",
          "ru": "Быстрота, ловкость, координация — с мячом"
        },
        {
          "uz": "Alohida \"yugurish\" kerak emas: o'yinning o'zi yuklama beradi",
          "ru": "Отдельный «бег» не нужен: нагрузку даёт сама игра"
        }
      ],
      "mental": [
        {
          "uz": "Xatodan qo'rqmaslik — xato o'rganishning bir qismi",
          "ru": "Не бояться ошибок — ошибка часть обучения"
        },
        {
          "uz": "Jamoada o'zini kerakli his qilish, do'stlik",
          "ru": "Чувствовать себя нужным в команде, дружба"
        }
      ]
    },
    "formats": [
      {
        "uz": "4×4 dan 7×7 gacha, kichik maydon",
        "ru": "От 4×4 до 7×7, небольшое поле"
      },
      {
        "uz": "Neytral o'yinchilar bilan (masalan 3×3+2) — hujumda son ustunligi",
        "ru": "С нейтральными (например 3×3+2) — численное преимущество в атаке"
      },
      {
        "uz": "To'p: 4-o'lcham",
        "ru": "Мяч: размер 4"
      }
    ],
    "session": {
      "uz": "Global – Analitik – Global: o'yin bilan boshlang va kimga nima kerakligini kuzating; keyin bitta texnik mavzuni raqibsiz takrorlang (tezlikdan ko'ra aniqlik muhim); oxirida yana o'yin — ko'nikma o'yinda ishladimi, tekshiring.",
      "ru": "Глобально – Аналитически – Глобально: начните с игры и понаблюдайте, кому что нужно; затем повторяйте одну техническую тему без соперника (точность важнее скорости); в конце снова игра — проверьте, работает ли навык."
    },
    "coachDo": [
      {
        "uz": "Haftada bir marta yig'ilsangiz ham: qiziqarli badan qizdirish, mini-o'yinlar, oxirida haqiqiy o'yin",
        "ru": "Даже если встречаетесь раз в неделю: интересная разминка, мини-игры, в конце настоящая игра"
      },
      {
        "uz": "O'rinlarni almashtiring — hamma hujumda ham, himoyada ham o'ynasin",
        "ru": "Меняйте позиции — каждый играет и в атаке, и в защите"
      },
      {
        "uz": "Natijani emas, harakatni maqtang",
        "ru": "Хвалите усилие, а не результат"
      }
    ],
    "coachAvoid": [
      {
        "uz": "Har bir harakatni to'xtatib tuzatish (ortiqcha murabbiylik)",
        "ru": "Останавливать и поправлять каждое действие (чрезмерный контроль тренера)"
      },
      {
        "uz": "Faqat kuchli bolalarni o'ynatish",
        "ru": "Выпускать только сильных"
      }
    ],
    "heading": {
      "uz": "10–12 yoshda boshlang'ich o'rgatish: raqibsiz, yaqin masofadan, yengil to'p bilan. \"Yoshim — bosh zarbalarim\": masalan 10 yoshli bola haftasiga 10 tadan ko'p emas.",
      "ru": "С 10–12 лет начальное обучение: без соперника, с близкого расстояния, лёгким мячом. «Мой возраст — мои удары»: например 10-летний не больше 10 в неделю."
    },
    "sources": [
      "fifaGrass",
      "fifaGAG",
      "fifaWeek",
      "uefaRules",
      "uefaNews",
      "uefaHead"
    ]
  },
  {
    "id": "st3",
    "ages": "12–14",
    "title": {
      "uz": "O'yinni tushunishni o'rganish",
      "ru": "Учиться понимать игру"
    },
    "goal": {
      "uz": "Texnikani bosim ostida va to'g'ri qaror bilan qo'llash.",
      "ru": "Применять технику под давлением и с правильным решением."
    },
    "profile": [
      {
        "uz": "Bo'y tez o'sadi: koordinatsiya vaqtincha yomonlashishi mumkin",
        "ru": "Быстрый рост: координация может временно ухудшиться"
      },
      {
        "uz": "Bir yoshdagi bolalar jismoniy jihatdan juda farq qiladi (erta va kech yetiluvchilar)",
        "ru": "Ровесники сильно различаются физически (ранние и поздние)"
      },
      {
        "uz": "Tengdoshlar fikri juda muhim, o'zini tasdiqlashni istaydi",
        "ru": "Мнение сверстников очень важно, хочет самоутвердиться"
      }
    ],
    "focus": {
      "technical": [
        {
          "uz": "Bosim ostida birinchi teginish, uzatma va zarba texnikasi",
          "ru": "Первое касание, передача и удар под давлением"
        },
        {
          "uz": "Zarba: avval texnika, keyin kuch va tezlik",
          "ru": "Удар: сначала техника, потом сила и скорость"
        }
      ],
      "tactical": [
        {
          "uz": "To'pni saqlash, o'yinni oldinga olib chiqish, imkoniyat yaratish",
          "ru": "Владение, продвижение мяча, создание моментов"
        },
        {
          "uz": "Kichik guruh harakatlari: sug'urta, kenglik, chuqurlik",
          "ru": "Групповые действия: страховка, ширина, глубина"
        },
        {
          "uz": "Jamoa shakli va to'psiz harakat",
          "ru": "Форма команды и движение без мяча"
        }
      ],
      "physical": [
        {
          "uz": "Tana og'irligi bilan kuch, muvozanat, kor (qorin-bel)",
          "ru": "Сила с собственным весом, баланс, кор"
        },
        {
          "uz": "O'sish davrida yuklamani ehtiyotkorlik bilan rejalash — jarohatning oldini olish",
          "ru": "Аккуратно планировать нагрузку в период роста — профилактика травм"
        }
      ],
      "mental": [
        {
          "uz": "Mas'uliyat: o'z rivojlanishi uchun uy vazifalari",
          "ru": "Ответственность: домашние задания для своего развития"
        },
        {
          "uz": "Yetakchilik, jamoaviylik, bosim ostida ishonch",
          "ru": "Лидерство, командность, уверенность под давлением"
        }
      ]
    },
    "formats": [
      {
        "uz": "7×7 va 9×9, 13–14 yoshdan katta maydon va 11×11 ga o'tish",
        "ru": "7×7 и 9×9, с 13–14 лет переход на большое поле и 11×11"
      },
      {
        "uz": "Rondo, son ustunligi o'yinlari, zonali o'yinlar",
        "ru": "Рондо, игры с численным перевесом, игры по зонам"
      },
      {
        "uz": "To'p: 4-o'lcham, 13–14 yoshdan 5-o'lcham",
        "ru": "Мяч: размер 4, с 13–14 лет размер 5"
      }
    ],
    "session": {
      "uz": "Bosqichli usul: 1) texnik asos — ko'p takror, raqibsiz, lekin musobaqa elementi bilan; 2) taktikani kiritish — savollar bering; 3) o'yinda qo'llash — cheklovlar kam, murabbiy kam aralashadi.",
      "ru": "Прогрессивный метод: 1) техническая база — много повторений, без соперника, но с элементом соревнования; 2) ввод тактики — задавайте вопросы; 3) применение в игре — меньше ограничений, тренер вмешивается мало."
    },
    "coachDo": [
      {
        "uz": "Bitta mavzuni butun mashg'ulot davomida saqlang",
        "ru": "Держите одну тему всё занятие"
      },
      {
        "uz": "Savol bilan o'rgating: \"Yana qanday variant bor edi?\"",
        "ru": "Учите вопросами: «Какой был ещё вариант?»"
      },
      {
        "uz": "Kech yetiluvchilarni tashlab yubormang; kerak bo'lsa bo'y-vazn bo'yicha guruhlang",
        "ru": "Не отсеивайте поздно созревающих; при необходимости группируйте по росту-весу"
      }
    ],
    "coachAvoid": [
      {
        "uz": "Bugungi kuchli (erta o'sgan) bolalarga tayanib, qolganlarni chetga surish",
        "ru": "Опираться только на сегодня сильных (рано выросших) и отодвигать остальных"
      },
      {
        "uz": "Kattalar mashg'ulotini nusxalash — bolalar kichik kattalar emas",
        "ru": "Копировать взрослые тренировки — дети не маленькие взрослые"
      }
    ],
    "heading": {
      "uz": "12 yoshdan badan qizdirishga bo'yin va yelka mashqlari. 14 yoshdan yengil bosim bilan, kam takror va kuzatuv ostida.",
      "ru": "С 12 лет — упражнения для шеи и плеч в разминке. С 14 лет — с лёгким давлением, малым числом повторов и под контролем."
    },
    "sources": [
      "fifaGrass",
      "fifaProg",
      "fifaSkill",
      "fifaGame",
      "fifaSpiral",
      "fifaTrain",
      "uefaU18",
      "uefaHead"
    ]
  },
  {
    "id": "st4",
    "ages": "15–17",
    "title": {
      "uz": "Katta futbolga tayyorlanish",
      "ru": "Подготовка к взрослому футболу"
    },
    "goal": {
      "uz": "O'z o'rnida o'ynash, musobaqa bosimi va mustaqil qaror.",
      "ru": "Игра на позиции, соревновательное давление и самостоятельность."
    },
    "profile": [
      {
        "uz": "Jismonan kattalarga yaqinlashadi — kuch va chidamlilik o'sadi",
        "ru": "Физически приближается к взрослым — растут сила и выносливость"
      },
      {
        "uz": "O'qish, ish, do'stlar — futboldan ketish xavfi yuqori (16–17 yosh)",
        "ru": "Учёба, работа, друзья — высокий риск ухода из футбола (16–17 лет)"
      },
      {
        "uz": "Ishonch, maqsad va adolatli munosabatga sezgir",
        "ru": "Чувствителен к доверию, цели и справедливому отношению"
      }
    ],
    "focus": {
      "technical": [
        {
          "uz": "Tezlikda va pozitsiyaga xos texnika (himoyachi, yarim himoyachi, hujumchi)",
          "ru": "Техника на скорости и по позиции (защитник, полузащитник, нападающий)"
        }
      ],
      "tactical": [
        {
          "uz": "Jamoa o'yin modeli: to'p bilan va to'psiz, o'tish fazalari",
          "ru": "Модель игры команды: с мячом, без мяча, переходы"
        },
        {
          "uz": "Standart holatlar, o'yinni o'qish",
          "ru": "Стандарты, чтение игры"
        }
      ],
      "physical": [
        {
          "uz": "Kuch, tezlik va chidamlilikni rejalashtirilgan holda oshirish",
          "ru": "Плановое развитие силы, скорости и выносливости"
        },
        {
          "uz": "Tiklanish: uyqu, ovqatlanish, yuklamani nazorat qilish",
          "ru": "Восстановление: сон, питание, контроль нагрузки"
        }
      ],
      "mental": [
        {
          "uz": "Maqsad qo'yish, o'z o'yinini tahlil qilish",
          "ru": "Ставить цели, анализировать свою игру"
        },
        {
          "uz": "G'alaba va mag'lubiyatni to'g'ri qabul qilish, yetakchilik",
          "ru": "Правильно принимать победы и поражения, лидерство"
        }
      ]
    },
    "formats": [
      {
        "uz": "11×11, katta maydon, 5-o'lcham to'p",
        "ru": "11×11, большое поле, мяч размер 5"
      },
      {
        "uz": "Turli darajadagi raqiblar bilan muntazam o'yinlar",
        "ru": "Регулярные игры с соперниками разного уровня"
      }
    ],
    "session": {
      "uz": "Kattalarnikiga yaqin: badan qizdirish, mavzu bo'yicha o'yin mashqlari, o'yin. Taktik va jismoniy yuklamani hafta davomida muvozanatlang.",
      "ru": "Близко к взрослой: разминка, игровые упражнения по теме, игра. Балансируйте тактическую и физическую нагрузку в течение недели."
    },
    "coachDo": [
      {
        "uz": "Har o'yinchi bilan yakka suhbat: maqsad va rivojlanish rejasi",
        "ru": "Индивидуальные беседы: цель и план развития"
      },
      {
        "uz": "O'yin vaqti bering — o'yinchi o'yinda o'sadi",
        "ru": "Давайте игровое время — игрок растёт в игре"
      }
    ],
    "coachAvoid": [
      {
        "uz": "Faqat natija uchun o'ynab, rivojlanishni unutish",
        "ru": "Играть только на результат и забыть о развитии"
      }
    ],
    "heading": {
      "uz": "16 yoshdan bosh zarbasi to'liq o'yinning bir qismi (kross, standartlar, havo kurashi). Bo'yin-kor mashqlari va bosh zarbalari sonini nazorat qilish davom etadi.",
      "ru": "С 16 лет игра головой — часть полной игры (навесы, стандарты, верховая борьба). Упражнения для шеи и кора и контроль количества ударов продолжаются."
    },
    "sources": [
      "fifaTrain",
      "fifaPlay",
      "fifaSpiral",
      "uefaU18",
      "uefaHead"
    ]
  }
];

export const PRINCIPLES: Principle[] = [
  {
    "id": "p1",
    "title": {
      "uz": "Bola markazda",
      "ru": "Ребёнок в центре"
    },
    "idea": {
      "uz": "Futbolga bolaning ko'zi bilan qarang: u o'ynash, do'stlar bilan bo'lish va o'zini xavfsiz his qilish uchun keladi. Bolalar kichik kattalar emas.",
      "ru": "Смотрите на футбол глазами ребёнка: он приходит играть, быть с друзьями и чувствовать себя в безопасности. Дети не маленькие взрослые."
    },
    "tips": [
      {
        "uz": "Mashg'ulot oxirida bolalardan so'rang: nima yoqdi?",
        "ru": "В конце спросите детей: что понравилось?"
      },
      {
        "uz": "Mashqni yoshga moslang, kattalarnikini ko'chirmang",
        "ru": "Подбирайте упражнения по возрасту, не копируйте взрослые"
      }
    ],
    "sources": [
      "uefaRules"
    ]
  },
  {
    "id": "p2",
    "title": {
      "uz": "Avval sevgi, keyin o'rganish",
      "ru": "Сначала любовь, потом обучение"
    },
    "idea": {
      "uz": "Ko'pchilik bolalar professional bo'lmaydi, lekin hammasi sog'lom va faol inson bo'lib ulg'ayishi mumkin. Futbolni sevgan bola uzoq qoladi va ko'proq o'rganadi.",
      "ru": "Большинство детей не станут профессионалами, но все могут вырасти здоровыми и активными. Ребёнок, который любит футбол, остаётся надолго и учится больше."
    },
    "tips": [
      {
        "uz": "Har mashg'ulotda albatta o'yin bo'lsin",
        "ru": "В каждом занятии обязательно должна быть игра"
      },
      {
        "uz": "Kuchsizlar ham ko'p to'p teginsin va gol ursin",
        "ru": "Слабые тоже должны много касаться мяча и забивать"
      }
    ],
    "sources": [
      "uefaRules",
      "fifaGrass"
    ]
  },
  {
    "id": "p3",
    "title": {
      "uz": "Hammani qamrab oling",
      "ru": "Включайте всех"
    },
    "idea": {
      "uz": "Mashg'ulot har xil darajadagi va har xil maqsaddagi bolalar uchun bo'lsin. Topshiriqni kuchli bola uchun qiyinlashtiring, zaif uchun osonlashtiring — lekin hamma bir o'yinda.",
      "ru": "Занятие — для детей любого уровня и мотивации. Усложняйте задание сильному, упрощайте слабому — но все в одной игре."
    },
    "tips": [
      {
        "uz": "Bitta mashqqa \"oson\" va \"qiyin\" variant tayyorlang",
        "ru": "Готовьте к упражнению «лёгкий» и «сложный» вариант"
      },
      {
        "uz": "Qizlar va yangilarga alohida e'tibor: qatnashishdagi to'siqlarni olib tashlang",
        "ru": "Особое внимание девочкам и новичкам: убирайте барьеры для участия"
      }
    ],
    "sources": [
      "uefaRules",
      "fifaSkill"
    ]
  },
  {
    "id": "p4",
    "title": {
      "uz": "O'yin – eng yaxshi o'qituvchi",
      "ru": "Игра — лучший учитель"
    },
    "idea": {
      "uz": "Mashg'ulotni o'yin bilan boshlang va o'yin bilan tugating, o'rtada bitta ko'nikmani takrorlang. Kichik o'yinlarda har bola ko'p teginish va ko'p qaror oladi.",
      "ru": "Начинайте и заканчивайте занятие игрой, в середине повторяйте один навык. В маленьких играх каждый получает много касаний и решений."
    },
    "tips": [
      {
        "uz": "4–8 yosh: O'yin – Mashq – O'yin",
        "ru": "4–8 лет: Игра – Упражнение – Игра"
      },
      {
        "uz": "8–12 yosh: Global – Analitik – Global",
        "ru": "8–12 лет: Глобально – Аналитически – Глобально"
      },
      {
        "uz": "12–15 yosh: texnika → taktika → o'yinda qo'llash",
        "ru": "12–15 лет: техника → тактика → применение в игре"
      }
    ],
    "sources": [
      "fifaPPP",
      "fifaGAG",
      "fifaProg"
    ]
  },
  {
    "id": "p5",
    "title": {
      "uz": "Spiral: mavzuga qayta-qayta qaytish",
      "ru": "Спираль: возвращаться к теме снова и снова"
    },
    "idea": {
      "uz": "Asosiy mavzular (to'pni saqlash, oldinga olib chiqish, imkoniyat yaratish, to'pni qaytarish) bir marta o'tilmaydi. Har yoshda ularga qaytib, murakkabroq qilib o'rgatiladi.",
      "ru": "Главные темы (владение, продвижение, создание моментов, отбор) не проходят один раз. В каждом возрасте к ним возвращаются и усложняют."
    },
    "tips": [
      {
        "uz": "Kuzat → maqsad qo'y → rejala → o'tkaz → tahlil qil → o'zgartir",
        "ru": "Наблюдай → поставь цель → спланируй → проведи → проанализируй → измени"
      },
      {
        "uz": "O'yinchi bir joyda \"qotib\" qolmasin — qiyinlikni asta oshiring",
        "ru": "Не давайте игроку «застрять» — постепенно повышайте сложность"
      }
    ],
    "sources": [
      "fifaSpiral"
    ]
  },
  {
    "id": "p6",
    "title": {
      "uz": "Savol bering, javobni aytib bermang",
      "ru": "Спрашивайте, а не подсказывайте"
    },
    "idea": {
      "uz": "Yo'naltiruvchi savollar o'yinchini o'zi o'ylashga majbur qiladi. O'yin qismida murabbiy chetga chiqib kuzatadi, bolalar sinab ko'rsin.",
      "ru": "Наводящие вопросы заставляют игрока думать самому. В игровой части тренер отходит и наблюдает, пусть дети пробуют."
    },
    "tips": [
      {
        "uz": "\"Qayerda bo'sh joy bor edi?\", \"Kim ochiq edi?\"",
        "ru": "«Где было свободное место?», «Кто был открыт?»"
      },
      {
        "uz": "Shaxsiy va ijobiy fikr bildiring, mashq paytida",
        "ru": "Давайте личную и позитивную обратную связь во время упражнения"
      }
    ],
    "sources": [
      "fifaPPP",
      "fifaSkill",
      "fifaGame"
    ]
  },
  {
    "id": "p7",
    "title": {
      "uz": "Musobaqa — rivojlanish uchun",
      "ru": "Соревнование — ради развития"
    },
    "idea": {
      "uz": "Musobaqa qo'rqitmasin, motivatsiya bersin. U adolat, hurmat va jamoaviylikni o'rgatadi. Formati bolalarga mos bo'lishi kerak: kichik maydon, kam o'yinchi, hamma o'ynaydi.",
      "ru": "Соревнование должно мотивировать, а не пугать. Оно учит честности, уважению и командности. Формат — под детей: маленькое поле, мало игроков, играют все."
    },
    "tips": [
      {
        "uz": "Mashq ichiga ochko va kichik musobaqalar qo'shing",
        "ru": "Добавляйте очки и мини-соревнования внутрь упражнений"
      },
      {
        "uz": "Turnirda hamma bolaga teng o'yin vaqti",
        "ru": "На турнире — равное игровое время всем"
      }
    ],
    "sources": [
      "uefaRules",
      "uefaNews",
      "fifaPlay"
    ]
  },
  {
    "id": "p8",
    "title": {
      "uz": "Biologik yoshni hisobga oling",
      "ru": "Учитывайте биологический возраст"
    },
    "idea": {
      "uz": "Bir yoshdagi bolalar bo'yi va kuchi bo'yicha 2–3 yilga farq qilishi mumkin. Erta o'sganlar bugun kuchli, kech o'sganlar ertaga yulduz bo'lishi mumkin.",
      "ru": "Ровесники могут отличаться по росту и силе на 2–3 года. Рано выросшие сильны сегодня, поздние могут стать звёздами завтра."
    },
    "tips": [
      {
        "uz": "Erta o'sganni bir yosh yuqoriga o'tkazish mumkin",
        "ru": "Рано созревшего можно перевести на год старше"
      },
      {
        "uz": "Kech o'sganni bo'yi o'xshash bolalar bilan mashq qildiring",
        "ru": "Поздно созревающего тренируйте с похожими по росту"
      },
      {
        "uz": "Bo'y va vaznni har 3 oyda yozib boring",
        "ru": "Записывайте рост и вес каждые 3 месяца"
      }
    ],
    "sources": [
      "fifaTrain",
      "fifaSpiral"
    ]
  },
  {
    "id": "p9",
    "title": {
      "uz": "Kam bola — ko'proq murabbiy vaqti",
      "ru": "Меньше детей — больше внимания тренера"
    },
    "idea": {
      "uz": "Bir murabbiyga to'g'ri keladigan o'yinchilar qancha kam bo'lsa, har biri shuncha ko'p e'tibor oladi. Kuchli federatsiyalarda 9–11 yoshda bir murabbiyga taxminan 10 bola to'g'ri keladi.",
      "ru": "Чем меньше игроков на тренера, тем больше внимания каждому. В сильных федерациях в 9–11 лет на тренера приходится около 10 детей."
    },
    "tips": [
      {
        "uz": "Katta guruhni 2–3 kichik maydonga bo'ling, yordamchi yoki ota-onani jalb qiling",
        "ru": "Делите большую группу на 2–3 поля, привлекайте помощника или родителя"
      },
      {
        "uz": "O'yinchilarga uy vazifasi bering (masalan, to'pni 100 marta yerga tushirmay o'ynatish)",
        "ru": "Давайте домашние задания (например, 100 набиваний)"
      }
    ],
    "sources": [
      "fifaTrain"
    ]
  },
  {
    "id": "p10",
    "title": {
      "uz": "Ota-onalar — hamkor",
      "ru": "Родители — партнёры"
    },
    "idea": {
      "uz": "Ota-onalarni muammo emas, yordamchi deb biling. Ularga qanday yordam berishlarini tushuntiring: qo'llab-quvvatlash, chetdan baqirmaslik, natijadan ko'ra quvonch.",
      "ru": "Родители — не проблема, а помощники. Объясните, как помочь: поддерживать, не кричать с бровки, радость важнее счёта."
    },
    "tips": [
      {
        "uz": "Mavsum boshida ota-onalar bilan qisqa uchrashuv",
        "ru": "Короткая встреча с родителями в начале сезона"
      },
      {
        "uz": "O'yin paytida ota-onalar chiziqdan uzoqroq tursin",
        "ru": "Во время игры родители стоят подальше от бровки"
      }
    ],
    "sources": [
      "uefaRules",
      "uefaNews"
    ]
  },
  {
    "id": "p11",
    "title": {
      "uz": "O'smirlar bilan muloqot",
      "ru": "Общение с подростками"
    },
    "idea": {
      "uz": "O'smir uchun do'stlik, jamoada qabul qilinish va o'zini boshqalar bilan solishtirish juda muhim. Murabbiyga hissiyotni boshqarish, tinglash, hamdardlik va aniq tushuntirish kerak.",
      "ru": "Для подростка очень важны дружба, принятие в команде и сравнение себя с другими. Тренеру нужны управление эмоциями, умение слушать, эмпатия и ясные объяснения."
    },
    "tips": [
      {
        "uz": "Hech kimni jamoa oldida kamsitmang",
        "ru": "Никого не унижайте перед командой"
      },
      {
        "uz": "Bola o'ynashni \"xohlasin\", \"majbur\" bo'lmasin",
        "ru": "Пусть ребёнок «хочет» играть, а не «должен»"
      }
    ],
    "sources": [
      "uefaU18"
    ]
  },
  {
    "id": "p12",
    "title": {
      "uz": "Bosh bilan o'ynash xavfsizligi",
      "ru": "Безопасная игра головой"
    },
    "idea": {
      "uz": "Bosh zarbasi bosqichma-bosqich o'rgatiladi: sifat miqdordan muhim. To'g'ri to'p, bo'yin-kor mashqlari va sog'liq birinchi o'rinda.",
      "ru": "Игру головой учат постепенно: качество важнее количества. Правильный мяч, упражнения для шеи и кора, здоровье прежде всего."
    },
    "tips": [
      {
        "uz": "Ho'l yoki juda qattiq to'p bilan bosh mashqi qilmang",
        "ru": "Не тренируйте игру головой мокрым или перекачанным мячом"
      },
      {
        "uz": "Bosh og'rig'i, bosh aylanishi, ko'ngil aynishi bo'lsa — darhol to'xtating, shu kuni qaytarmang, ota-onaga xabar bering, faqat shifokor ruxsati bilan qaytsin",
        "ru": "Головная боль, головокружение, тошнота — сразу остановить, в тот же день не возвращать, сообщить родителям, вернуть только с разрешения врача"
      }
    ],
    "sources": [
      "uefaHead"
    ]
  }
];
