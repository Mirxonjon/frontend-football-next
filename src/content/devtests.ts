// Player development card catalog, ported from the Pro Football source
// (pf-source src/devtests.ts). Field tests a coach can run and the 1–5 marks,
// following the four areas FIFA/UEFA use for young players. No age norms —
// only the player's own progress and the group average.

export interface Loc {
  uz: string;
  ru: string;
}

export type TestArea = "body" | "phys" | "tech";

export interface TestDef {
  id: string;
  area: TestArea;
  name: Loc;
  unit: Loc;
  /** which way is better; null = just tracked (height, weight) */
  better: "low" | "high" | null;
  /** first age band where the test is used */
  minAge: number;
  maxAge?: number;
  how: Loc;
  step: number;
}

export const TESTS: TestDef[] = [
  { id: "h", area: "body", name: { uz: "Bo'y", ru: "Рост" }, unit: { uz: "sm", ru: "см" }, better: null, minAge: 0, step: 0.5,
    how: { uz: "Poyabzalsiz, devorga orqa bilan. O'sish tezligini kuzatish uchun har 3 oyda o'lchang.", ru: "Без обуви, спиной к стене. Измеряйте раз в 3 месяца, чтобы видеть темп роста." } },
  { id: "w", area: "body", name: { uz: "Vazn", ru: "Вес" }, unit: { uz: "kg", ru: "кг" }, better: null, minAge: 0, step: 0.1,
    how: { uz: "Ertalab yoki mashg'ulotdan oldin, yengil kiyimda.", ru: "Утром или до тренировки, в лёгкой одежде." } },
  { id: "s10", area: "phys", name: { uz: "10 m ga yugurish", ru: "Бег 10 м" }, unit: { uz: "s", ru: "с" }, better: "low", minAge: 6, step: 0.01,
    how: { uz: "Yuqori startdan (tik turib). 2 urinish, yaxshisi yoziladi. Startdagi tezlanishni ko'rsatadi.", ru: "С высокого старта. 2 попытки, записывается лучшая. Показывает стартовое ускорение." } },
  { id: "s30", area: "phys", name: { uz: "30 m ga yugurish", ru: "Бег 30 м" }, unit: { uz: "s", ru: "с" }, better: "low", minAge: 8, step: 0.01,
    how: { uz: "Yuqori startdan. 2 urinish, orasida to'liq dam (2–3 daqiqa).", ru: "С высокого старта. 2 попытки, между ними полный отдых (2–3 минуты)." } },
  { id: "shuttle", area: "phys", name: { uz: "Moki yugurish 4×9 m", ru: "Челночный бег 4×9 м" }, unit: { uz: "s", ru: "с" }, better: "low", minAge: 8, step: 0.01,
    how: { uz: "9 m oraliqda ikki chiziq, 4 marta yugurib, har chiziqqa qo'l tegiziladi. Chaqqonlik va yo'nalishni o'zgartirish.", ru: "Две линии в 9 м, 4 отрезка с касанием линии рукой. Ловкость и смена направления." } },
  { id: "jump", area: "phys", name: { uz: "Joyidan uzunlikka sakrash", ru: "Прыжок в длину с места" }, unit: { uz: "sm", ru: "см" }, better: "high", minAge: 6, step: 1,
    how: { uz: "Ikki oyoqda sakrab, tovondan o'lchanadi. 3 urinish, eng uzog'i yoziladi. Oyoq kuchi.", ru: "Толчок двумя ногами, замер по пятке. 3 попытки, лучшая. Сила ног." } },
  { id: "cooper", area: "phys", name: { uz: "Kuper testi (12 daqiqa)", ru: "Тест Купера (12 минут)" }, unit: { uz: "m", ru: "м" }, better: "high", minAge: 12, step: 10,
    how: { uz: "12 daqiqada aylana bo'ylab iloji boricha uzoq yugurish (FIFA, 8.1-qism). O'yin kuni va oldingi kuni o'tkazmang.", ru: "12 минут как можно дальше по кругу (FIFA, часть 8.1). Не проводите в день матча и накануне." } },
  { id: "juggle", area: "tech", name: { uz: "Jonglyaj", ru: "Жонглирование" }, unit: { uz: "marta", ru: "раз" }, better: "high", minAge: 6, step: 1,
    how: { uz: "To'pni yerga tushirmay oyoq, son, bosh bilan urish. 2 urinish, ko'pi yoziladi.", ru: "Набивание мяча ногами, бедром, головой без падения на землю. 2 попытки, лучшая." } },
  { id: "slalom", area: "tech", name: { uz: "To'p bilan slalom", ru: "Ведение мяча слаломом" }, unit: { uz: "s", ru: "с" }, better: "low", minAge: 6, step: 0.01,
    how: { uz: "6 ta fishka bir chiziqda 2 m oraliqda, borib-kelish. Har safar bir xil joylashuv.", ru: "6 фишек в линию через 2 м, туда и обратно. Каждый раз одна и та же расстановка." } },
  { id: "pass", area: "tech", name: { uz: "Pas aniqligi", ru: "Точность передач" }, unit: { uz: "/10", ru: "/10" }, better: "high", minAge: 6, step: 1,
    how: { uz: "10 m dan 2 m kenglikdagi kichik darvozaga 10 ta pas: 5 tasi o'ng, 5 tasi chap oyoq bilan. Kichiklar uchun 6–8 m.", ru: "10 передач с 10 м в мини-ворота шириной 2 м: 5 правой, 5 левой. Для младших 6–8 м." } },
  { id: "shot", area: "tech", name: { uz: "Zarba aniqligi", ru: "Точность ударов" }, unit: { uz: "/10", ru: "/10" }, better: "high", minAge: 8, step: 1,
    how: { uz: "Jarima maydoni chizig'idan (kichiklar 9–11 m) darvoza burchaklariga 10 ta zarba. Burchak zonalari fishka yoki lenta bilan ajratiladi.", ru: "10 ударов с линии штрафной (младшие 9–11 м) в углы ворот. Угловые зоны отмечены фишками или лентой." } },
];
export const TEST: Record<string, TestDef> = Object.fromEntries(TESTS.map((x) => [x.id, x]));

/** FIFA/UEFA development bands: 4–7, 8–11, 12–14, 15–17, adults. */
export interface Band {
  id: string;
  from: number;
  to: number;
  name: Loc;
  focus: Loc;
}
export const BANDS: Band[] = [
  { id: "b4", from: 0, to: 7, name: { uz: "4–7 yosh", ru: "4–7 лет" },
    focus: { uz: "O'yin va zavq: koordinatsiya, to'p bilan do'stlashish, tezkorlik. Testlar o'yin shaklida, natijani boshqalar bilan solishtirmang.", ru: "Игра и удовольствие: координация, дружба с мячом, быстрота. Тесты в игровой форме, не сравнивайте детей между собой." } },
  { id: "b8", from: 8, to: 11, name: { uz: "8–11 yosh", ru: "8–11 лет" },
    focus: { uz: "Texnikani o'rganishning oltin yoshi: dribling, pas, zarba, chaqqonlik va tezlik. Chidamlilik maxsus o'lchanmaydi.", ru: "Золотой возраст обучения технике: дриблинг, передача, удар, ловкость и быстрота. Выносливость отдельно не тестируют." } },
  { id: "b12", from: 12, to: 14, name: { uz: "12–14 yosh", ru: "12–14 лет" },
    focus: { uz: "Tez o'sish davri: bo'yni har 3 oyda o'lchang. Texnika bosim ostida, tezlik; aerob chidamlilikni o'lchash boshlanadi.", ru: "Период быстрого роста: измеряйте рост каждые 3 месяца. Техника под давлением, быстрота; начинают измерять аэробную выносливость." } },
  { id: "b15", from: 15, to: 17, name: { uz: "15–17 yosh", ru: "15–17 лет" },
    focus: { uz: "Jismoniy sifatlar to'liq o'lchanadi: tezlik, sakrash kuchi, chidamlilik. Natija FIFA jadvali bilan baholanadi (Kuper testi).", ru: "Физические качества измеряются полностью: быстрота, прыгучесть, выносливость. Результат оценивается по таблице FIFA (тест Купера)." } },
  { id: "b18", from: 18, to: 99, name: { uz: "18+ (kattalar)", ru: "18+ (взрослые)" },
    focus: { uz: "Professional darajadagi to'liq test majmuasi.", ru: "Полный комплекс тестов профессионального уровня." } },
];
export const bandOf = (age: number | null): Band =>
  BANDS.find((b) => age != null && age >= b.from && age <= b.to) ?? BANDS[1];

/** Tests that fit this age (only these are offered). */
export const testsFor = (age: number | null): TestDef[] => {
  const b = bandOf(age);
  return TESTS.filter((x) => x.minAge <= b.to && (x.maxAge ?? 99) >= b.from);
};

export type MarkArea = "tech" | "tact" | "phys" | "psy";
export interface MarkItem {
  id: string;
  name: Loc;
  min?: number;
}
export const MARK_AREAS: { id: MarkArea; name: Loc; items: MarkItem[] }[] = [
  { id: "tech", name: { uz: "Texnika", ru: "Техника" }, items: [
    { id: "touch", name: { uz: "To'pni qabul qilish (birinchi teginish)", ru: "Приём мяча (первое касание)" } },
    { id: "pass", name: { uz: "Pas", ru: "Передача" } },
    { id: "drib", name: { uz: "Dribling va 1×1", ru: "Дриблинг и 1×1" } },
    { id: "shot", name: { uz: "Zarba", ru: "Удар" } },
  ] },
  { id: "tact", name: { uz: "Taktika", ru: "Тактика" }, items: [
    { id: "pos", min: 8, name: { uz: "Joy tanlash va ochilish", ru: "Выбор позиции и открывание" } },
    { id: "dec", name: { uz: "Qaror qabul qilish", ru: "Принятие решений" } },
    { id: "def", min: 8, name: { uz: "Himoyada harakat", ru: "Действия в обороне" } },
  ] },
  { id: "phys", name: { uz: "Jismoniy", ru: "Физические" }, items: [
    { id: "speed", name: { uz: "Tezlik", ru: "Быстрота" } },
    { id: "coord", name: { uz: "Koordinatsiya va chaqqonlik", ru: "Координация и ловкость" } },
    { id: "endur", min: 12, name: { uz: "Chidamlilik", ru: "Выносливость" } },
  ] },
  { id: "psy", name: { uz: "Psixologiya", ru: "Психология" }, items: [
    { id: "att", name: { uz: "Ishtiyoq va intizom", ru: "Настрой и дисциплина" } },
    { id: "team", name: { uz: "Jamoaviylik", ru: "Командная игра" } },
    { id: "focus", min: 8, name: { uz: "Diqqat va xatodan keyin tiklanish", ru: "Концентрация и реакция на ошибку" } },
  ] },
];

export const MARK_LABEL: Loc[] = [
  { uz: "Boshlang'ich", ru: "Начальный" },
  { uz: "Rivojlanmoqda", ru: "Развивается" },
  { uz: "Yaxshi", ru: "Хорошо" },
  { uz: "Juda yaxshi", ru: "Очень хорошо" },
  { uz: "A'lo", ru: "Отлично" },
];

/** Positions and their labels. */
export const POSITIONS: { key: string; uz: string; ru: string }[] = [
  { key: "GK", uz: "Darvozabon", ru: "Вратарь" },
  { key: "DF", uz: "Himoyachi", ru: "Защитник" },
  { key: "MF", uz: "Yarim himoyachi", ru: "Полузащитник" },
  { key: "FW", uz: "Hujumchi", ru: "Нападающий" },
];

/** Player age from birthDate (ISO) or the team name (U10 → 10). */
export function playerAge(birthDate?: string | null, teamName?: string, now = new Date()): number | null {
  if (birthDate) {
    const [y, m, d] = birthDate.slice(0, 10).split("-").map(Number);
    let a = now.getFullYear() - y;
    if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) a--;
    return a;
  }
  const m = /U[\s-]?(\d+)/i.exec(teamName || "");
  if (m) return Number(m[1]);
  return null;
}

/** Cooper test grade for team sports (FIFA part 8.1), meant for 15+. */
export function cooperGrade(m: number): Loc {
  if (m > 3200) return { uz: "juda yaxshi", ru: "очень хорошо" };
  if (m > 2800) return { uz: "yaxshi", ru: "хорошо" };
  if (m > 2400) return { uz: "qoniqarsiz", ru: "неудовлетворительно" };
  if (m >= 2000) return { uz: "yomon", ru: "плохо" };
  return { uz: "juda yomon", ru: "очень плохо" };
}

export type PlayerEval = {
  id?: number;
  playerId: number;
  date: string; // YYYY-MM-DD (API returns ISO; slice at use)
  tests?: Record<string, number> | null;
  marks?: Record<string, number> | null;
  note?: string | null;
};

/** Average of the area's marks in one assessment (null if none). */
export function areaAvg(e: PlayerEval | undefined, area: MarkArea): number | null {
  if (!e?.marks) return null;
  const ids = MARK_AREAS.find((a) => a.id === area)!.items.map((i) => i.id);
  const v = ids
    .map((id) => e.marks![area + "." + id])
    .filter((x): x is number => typeof x === "number");
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/** Latest assessment that has marks. */
export const lastMarked = (list: PlayerEval[]): PlayerEval | undefined =>
  [...list].reverse().find((e) => e.marks && Object.keys(e.marks).length);

/** Latest value of one test across a player's evals (with previous for trend). */
export function lastTest(list: PlayerEval[], test: string): { v: number; prev?: number } | null {
  const series = list
    .filter((e) => e.tests && typeof e.tests[test] === "number")
    .map((e) => e.tests![test]);
  if (!series.length) return null;
  return { v: series[series.length - 1], prev: series.length > 1 ? series[series.length - 2] : undefined };
}

/** +1 better, -1 worse, 0 same / not comparable. */
export function trend(test: TestDef, prev: number | undefined, cur: number): -1 | 0 | 1 {
  if (prev == null || test.better == null || prev === cur) return 0;
  return (test.better === "low" ? cur < prev : cur > prev) ? 1 : -1;
}

export const fmtTest = (v: number, step: number): string =>
  step < 1 ? v.toFixed(step < 0.1 ? 2 : 1) : String(Math.round(v));

/** Mark items that fit this age (e.g. no endurance mark before 12). */
export const itemsFor = (items: MarkItem[], age: number | null): MarkItem[] => {
  const b = bandOf(age);
  return items.filter((i) => (i.min ?? 0) <= b.to);
};
