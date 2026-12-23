/*
 * Player development card: the tests a coach can run and the 1–5 marks.
 * Marks follow the four areas FIFA and UEFA use to describe a young player (technique, tactics,
 * physical, psychology/social). Tests are simple field tests that need only cones, a stopwatch and
 * a tape. No age norms are shown (our books give none for children), only the player's own progress
 * and the group's average. The only graded test is Cooper's, with the adult team-sport table from
 * FIFA part 8.1, shown for 15+.
 */
import type { Eval, OwnTest, Player, Text } from './types'

export type TestArea = 'body' | 'phys' | 'tech'
export interface TestDef {
  id: string
  area: TestArea
  name: Text
  unit: Text
  /** which way is better; null = just tracked (height, weight) */
  better: 'low' | 'high' | null
  /** first age band (FIFA/UEFA stages) where the test is used */
  minAge: number
  /** last age where the test is still used (simple fun tests for small kids) */
  maxAge?: number
  /** what the test shows, in a few plain words */
  what: Text
  how: Text
  step: number
  /** made by the coach */
  own?: boolean
  /** no longer offered; results written before are still shown */
  off?: boolean
}

export const TESTS: TestDef[] = [
  { id: 'h', area: 'body', name: { uz: "Bo'y", ru: 'Рост' }, unit: { uz: 'sm', ru: 'см' }, better: null, minAge: 0, step: 0.5,
    what: { uz: "O'sish tezligi", ru: 'Темп роста' },
    how: { uz: "Poyabzalsiz, devorga orqa bilan. O'sish tezligini kuzatish uchun har 3 oyda o'lchang.", ru: 'Без обуви, спиной к стене. Измеряйте раз в 3 месяца, чтобы видеть темп роста.' } },
  { id: 'w', area: 'body', name: { uz: 'Vazn', ru: 'Вес' }, unit: { uz: 'kg', ru: 'кг' }, better: null, minAge: 0, step: 0.1,
    what: { uz: "Jismoniy rivojlanish", ru: 'Физическое развитие' },
    how: { uz: "Ertalab yoki mashg'ulotdan oldin, yengil kiyimda.", ru: 'Утром или до тренировки, в лёгкой одежде.' } },
  { id: 's10', area: 'phys', name: { uz: '10 m ga yugurish', ru: 'Бег 10 м' }, unit: { uz: 's', ru: 'с' }, better: 'low', minAge: 6, step: 0.01,
    what: { uz: "Startdagi tezlik", ru: 'Стартовая скорость' },
    how: { uz: "Yuqori startdan (tik turib). 2 urinish, yaxshisi yoziladi. Startdagi tezlanishni ko'rsatadi.", ru: 'С высокого старта. 2 попытки, записывается лучшая. Показывает стартовое ускорение.' } },
  { id: 's30', area: 'phys', name: { uz: '30 m ga yugurish', ru: 'Бег 30 м' }, unit: { uz: 's', ru: 'с' }, better: 'low', minAge: 8, step: 0.01,
    what: { uz: "Eng yuqori tezlik", ru: 'Максимальная скорость' },
    how: { uz: "Yuqori startdan. 2 urinish, orasida to'liq dam (2–3 daqiqa).", ru: 'С высокого старта. 2 попытки, между ними полный отдых (2–3 минуты).' } },
  { id: 'shuttle', off: true, area: 'phys', name: { uz: 'Moki yugurish 4×9 m', ru: 'Челночный бег 4×9 м' }, unit: { uz: 's', ru: 'с' }, better: 'low', minAge: 8, step: 0.01,
    what: { uz: "Chaqqonlik, yo'nalishni o'zgartirish", ru: 'Ловкость, смена направления' },
    how: { uz: "9 m oraliqda ikki chiziq, 4 marta yugurib, har chiziqqa qo'l tegiziladi. Chaqqonlik va yo'nalishni o'zgartirish.", ru: 'Две линии в 9 м, 4 отрезка с касанием линии рукой. Ловкость и смена направления.' } },
  { id: 'jump', area: 'phys', name: { uz: 'Joyidan uzunlikka sakrash', ru: 'Прыжок в длину с места' }, unit: { uz: 'sm', ru: 'см' }, better: 'high', minAge: 6, step: 1,
    what: { uz: "Oyoq kuchi", ru: 'Сила ног' },
    how: { uz: "Ikki oyoqda sakrab, tovondan o'lchanadi. 3 urinish, eng uzog'i yoziladi. Oyoq kuchi.", ru: 'Толчок двумя ногами, замер по пятке. 3 попытки, лучшая. Сила ног.' } },
  { id: 'cooper', area: 'phys', name: { uz: 'Kuper testi (12 daqiqa)', ru: 'Тест Купера (12 минут)' }, unit: { uz: 'm', ru: 'м' }, better: 'high', minAge: 12, step: 10,
    what: { uz: "Chidamlilik", ru: 'Выносливость' },
    how: { uz: "12 daqiqada aylana bo'ylab iloji boricha uzoq yugurish (FIFA, 8.1-qism). O'yin kuni va oldingi kuni o'tkazmang.", ru: '12 минут как можно дальше по кругу (FIFA, часть 8.1). Не проводите в день матча и накануне.' } },
  { id: 'juggle', off: true, area: 'tech', name: { uz: 'Jonglyaj', ru: 'Жонглирование' }, unit: { uz: 'marta', ru: 'раз' }, better: 'high', minAge: 6, step: 1,
    what: { uz: "To'pni his qilish", ru: 'Чувство мяча' },
    how: { uz: "To'pni yerga tushirmay oyoq, son, bosh bilan urish. 2 urinish, ko'pi yoziladi.", ru: 'Набивание мяча ногами, бедром, головой без падения на землю. 2 попытки, лучшая.' } },
  { id: 'slalom', area: 'tech', name: { uz: "To'p bilan slalom", ru: 'Ведение мяча слаломом' }, unit: { uz: 's', ru: 'с' }, better: 'low', minAge: 6, step: 0.01,
    what: { uz: "To'pni tez olib yurish", ru: 'Быстрое ведение мяча' },
    how: { uz: "6 ta fishka bir chiziqda 2 m oraliqda, borib-kelish. Har safar bir xil joylashuv.", ru: '6 фишек в линию через 2 м, туда и обратно. Каждый раз одна и та же расстановка.' } },
  { id: 'pass', area: 'tech', name: { uz: 'Pas aniqligi', ru: 'Точность передач' }, unit: { uz: '/10', ru: '/10' }, better: 'high', minAge: 6, step: 1,
    what: { uz: "Pasning aniqligi", ru: 'Точность паса' },
    how: { uz: "10 m dan 2 m kenglikdagi kichik darvozaga 10 ta pas: 5 tasi o'ng, 5 tasi chap oyoq bilan. Kichiklar uchun 6–8 m.", ru: '10 передач с 10 м в мини-ворота шириной 2 м: 5 правой, 5 левой. Для младших 6–8 м.' } },
  { id: 'shot', area: 'tech', name: { uz: 'Zarba aniqligi', ru: 'Точность ударов' }, unit: { uz: '/10', ru: '/10' }, better: 'high', minAge: 8, step: 1,
    what: { uz: "Zarbaning aniqligi", ru: 'Точность удара' },
    how: { uz: "Jarima maydoni chizig'idan (kichiklar 9–11 m) darvoza burchaklariga 10 ta zarba. Burchak zonalari fishka yoki lenta bilan ajratiladi.", ru: '10 ударов с линии штрафной (младшие 9–11 м) в углы ворот. Угловые зоны отмечены фишками или лентой.' } },
]
export const TEST = Object.fromEntries(TESTS.map((x) => [x.id, x])) as Record<string, TestDef>

/** What a coach's own test can be measured in. */
export const UNITS: Record<OwnTest['unit'], { name: Text; unit: Text; step: number }> = {
  s: { name: { uz: 'Soniya', ru: 'Секунды' }, unit: { uz: 's', ru: 'с' }, step: 0.01 },
  sm: { name: { uz: 'Santimetr', ru: 'Сантиметры' }, unit: { uz: 'sm', ru: 'см' }, step: 1 },
  m: { name: { uz: 'Metr', ru: 'Метры' }, unit: { uz: 'm', ru: 'м' }, step: 0.1 },
  marta: { name: { uz: 'Necha marta', ru: 'Количество раз' }, unit: { uz: 'marta', ru: 'раз' }, step: 1 },
  '/10': { name: { uz: '10 tadan nechta', ru: 'Сколько из 10' }, unit: { uz: '/10', ru: '/10' }, step: 1 },
}
const OWN: Text = { uz: "O'z testim", ru: 'Мой тест' }
const toTest = (x: OwnTest): TestDef => ({
  id: x.id, area: x.area, name: { uz: x.name, ru: x.name }, unit: UNITS[x.unit].unit, step: UNITS[x.unit].step,
  better: x.better, minAge: 0, what: OWN, how: { uz: x.how ?? '', ru: x.how ?? '' }, own: true, off: x.hidden,
})
/** The ready tests and the coach's own ones, also those taken off the list (their results are still shown). */
export const allTests = (own: OwnTest[] | undefined): TestDef[] => [...TESTS, ...(own ?? []).map(toTest)]
export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Development stages used in Bilim (FIFA/UEFA): 4–7, 8–11, 12–14, 15–17, plus adults. */
export interface Band { id: string; from: number; to: number; name: Text; focus: Text }
export const BANDS: Band[] = [
  { id: 'b4', from: 0, to: 7, name: { uz: '4–7 yosh', ru: '4–7 лет' },
    focus: { uz: "O'yin va zavq: koordinatsiya, to'p bilan do'stlashish, tezkorlik. Testlar o'yin shaklida, natijani boshqalar bilan solishtirmang.", ru: 'Игра и удовольствие: координация, дружба с мячом, быстрота. Тесты в игровой форме, не сравнивайте детей между собой.' } },
  { id: 'b8', from: 8, to: 11, name: { uz: '8–11 yosh', ru: '8–11 лет' },
    focus: { uz: "Texnikani o'rganishning oltin yoshi: dribling, pas, zarba, chaqqonlik va tezlik. Chidamlilik maxsus o'lchanmaydi.", ru: 'Золотой возраст обучения технике: дриблинг, передача, удар, ловкость и быстрота. Выносливость отдельно не тестируют.' } },
  { id: 'b12', from: 12, to: 14, name: { uz: '12–14 yosh', ru: '12–14 лет' },
    focus: { uz: "Tez o'sish davri: bo'yni har 3 oyda o'lchang. Texnika bosim ostida, tezlik; aerob chidamlilikni o'lchash boshlanadi.", ru: 'Период быстрого роста: измеряйте рост каждые 3 месяца. Техника под давлением, быстрота; начинают измерять аэробную выносливость.' } },
  { id: 'b15', from: 15, to: 17, name: { uz: '15–17 yosh', ru: '15–17 лет' },
    focus: { uz: "Jismoniy sifatlar to'liq o'lchanadi: tezlik, sakrash kuchi, chidamlilik. Natija FIFA jadvali bilan baholanadi (Kuper testi).", ru: 'Физические качества измеряются полностью: быстрота, прыгучесть, выносливость. Результат оценивается по таблице FIFA (тест Купера).' } },
  { id: 'b18', from: 18, to: 99, name: { uz: '18+ (kattalar)', ru: '18+ (взрослые)' },
    focus: { uz: 'Professional darajadagi to\'liq test majmuasi.', ru: 'Полный комплекс тестов профессионального уровня.' } },
]
export const bandOf = (age: number | null) => BANDS.find((b) => age != null && age >= b.from && age <= b.to) ?? BANDS[1]

/** Tests that fit this age (and only these are offered); the coach's own tests fit every age. */
export const testsFor = (age: number | null, own?: OwnTest[]) => { const b = bandOf(age); return allTests(own).filter((x) => !x.off && x.minAge <= b.to && (x.maxAge ?? 99) >= b.from) }

export type MarkArea = 'tech' | 'tact' | 'phys' | 'psy'
export const MARK_AREAS: { id: MarkArea; name: Text; items: { id: string; name: Text; min?: number }[] }[] = [
  { id: 'tech', name: { uz: 'Texnika', ru: 'Техника' }, items: [
    { id: 'touch', name: { uz: "To'pni qabul qilish (birinchi teginish)", ru: 'Приём мяча (первое касание)' } },
    { id: 'pass', name: { uz: 'Pas', ru: 'Передача' } },
    { id: 'drib', name: { uz: 'Dribling va 1×1', ru: 'Дриблинг и 1×1' } },
    { id: 'shot', name: { uz: 'Zarba', ru: 'Удар' } },
  ] },
  { id: 'tact', name: { uz: 'Taktika', ru: 'Тактика' }, items: [
    { id: 'pos', min: 8, name: { uz: 'Joy tanlash va ochilish', ru: 'Выбор позиции и открывание' } },
    { id: 'dec', name: { uz: 'Qaror qabul qilish', ru: 'Принятие решений' } },
    { id: 'def', min: 8, name: { uz: 'Himoyada harakat', ru: 'Действия в обороне' } },
  ] },
  { id: 'phys', name: { uz: 'Jismoniy', ru: 'Физические' }, items: [
    { id: 'speed', name: { uz: 'Tezlik', ru: 'Быстрота' } },
    { id: 'coord', name: { uz: 'Koordinatsiya va chaqqonlik', ru: 'Координация и ловкость' } },
    { id: 'endur', min: 12, name: { uz: 'Chidamlilik', ru: 'Выносливость' } },
  ] },
  { id: 'psy', name: { uz: 'Psixologiya', ru: 'Психология' }, items: [
    { id: 'att', name: { uz: 'Ishtiyoq va intizom', ru: 'Настрой и дисциплина' } },
    { id: 'team', name: { uz: 'Jamoaviylik', ru: 'Командная игра' } },
    { id: 'focus', min: 8, name: { uz: 'Diqqat va xatodan keyin tiklanish', ru: 'Концентрация и реакция на ошибку' } },
  ] },
]
export const MARK_LABEL: Text[] = [
  { uz: "Boshlang'ich", ru: 'Начальный' },
  { uz: 'Rivojlanmoqda', ru: 'Развивается' },
  { uz: 'Yaxshi', ru: 'Хорошо' },
  { uz: 'Juda yaxshi', ru: 'Очень хорошо' },
  { uz: "A'lo", ru: 'Отлично' },
]

/** Age from the group's name (U10 -> 10); null if the name has none. */
export function groupAge(group: string): number | null {
  const m = /U(\d+)/i.exec(group)
  if (m) return Number(m[1])
  return /pro|18/i.test(group) ? 18 : null
}

/** Player's age: from the year of birth, otherwise from the group (U10 -> 10). */
export function playerAge(p: Player, now = new Date()): number | null {
  if (p.birth) {
    const [y, m, d] = p.birth.split('-').map(Number)
    let a = now.getFullYear() - y
    if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) a--
    return a
  }
  if (p.born) return playerAge({ ...p, birth: `${p.born}-07-01` }, now) // year only: mid-year birthday, same as ageOn in norms.ts
  return groupAge(p.group)
}

/** Cooper test grade for team sports (FIFA part 8.1), meant for 15+. */
export function cooperGrade(m: number): Text {
  if (m > 3200) return { uz: 'juda yaxshi', ru: 'очень хорошо' }
  if (m > 2800) return { uz: 'yaxshi', ru: 'хорошо' }
  if (m > 2400) return { uz: 'qoniqarsiz', ru: 'неудовлетворительно' }
  if (m >= 2000) return { uz: 'yomon', ru: 'плохо' }
  return { uz: 'juda yomon', ru: 'очень плохо' }
}

export const evalId = (pid: string, date: string) => pid + '_' + date

/** A player's assessments, oldest first. */
export const evalsOf = (evals: Eval[] | undefined, pid: string) =>
  (evals ?? []).filter((e) => e.pid === pid).sort((a, b) => a.date.localeCompare(b.date))

/** Every result of one test, oldest first. */
export const testSeries = (list: Eval[], test: string) =>
  list.filter((e) => e.tests?.[test] != null).map((e) => ({ date: e.date, v: e.tests![test] }))

/** Was this area marked skill by skill? */
export const hasItemMarks = (e: Eval | undefined, area: MarkArea) => MARK_AREAS.find((a) => a.id === area)!.items.some((i) => typeof e?.marks?.[area + '.' + i.id] === 'number')

/** The area's mark in one assessment: the average of its skills, else the single mark given to the whole area (key "tech"); null if none. */
export function areaAvg(e: Eval | undefined, area: MarkArea): number | null {
  if (!e?.marks) return null
  const ids = MARK_AREAS.find((a) => a.id === area)!.items.map((i) => i.id)
  const v = ids.map((id) => e.marks![area + '.' + id]).filter((x): x is number => typeof x === 'number')
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : e.marks[area] ?? null
}

/** Latest assessment that has marks. */
export const lastMarked = (list: Eval[]) => [...list].reverse().find((e) => e.marks && Object.keys(e.marks).length)

/** +1 better, -1 worse, 0 same / not comparable. */
export function trend(test: TestDef, prev: number | undefined, cur: number): -1 | 0 | 1 {
  if (prev == null || test.better == null || prev === cur) return 0
  return (test.better === 'low' ? cur < prev : cur > prev) ? 1 : -1
}

export const fmt = (v: number, step: number) => (step < 1 ? v.toFixed(step < 0.1 ? 2 : 1) : String(Math.round(v)))

const MORE: Record<string, [up: Text, down: Text]> = {
  s: [{ uz: 'sekinroq', ru: 'медленнее' }, { uz: 'tezroq', ru: 'быстрее' }],
  sm: [{ uz: 'uzoqroq', ru: 'дальше' }, { uz: 'yaqinroq', ru: 'ближе' }],
}
const COUNT: [Text, Text] = [{ uz: "ko'proq", ru: 'больше' }, { uz: 'kamroq', ru: 'меньше' }]

/** The change between two results in plain words ("0.12 s tezroq"); height and weight get only the number. */
export function diffText(test: TestDef, prev: number, cur: number): { text: Text; tr: -1 | 0 | 1 } {
  const d = fmt(Math.abs(cur - prev), test.step)
  if (Number(d) === 0) return { text: { uz: "o'zgarmadi", ru: 'без изменений' }, tr: 0 }
  const up = cur > prev
  if (!test.better) { const v = (up ? '+' : '−') + d; return { text: { uz: `${v} ${test.unit.uz}`, ru: `${v} ${test.unit.ru}` }, tr: 0 } }
  const w = ((test.own && test.unit.uz !== 's' ? undefined : MORE[test.unit.uz]) ?? COUNT)[up ? 0 : 1] // an own test in cm need not be a distance
  const unit = test.unit.uz.startsWith('/') ? { uz: 'ta', ru: '' } : test.unit // "/10" is a score, not a unit
  return { text: { uz: `${d} ${unit.uz} ${w.uz}`, ru: `на ${d} ${unit.ru} ${w.ru}`.replace(/  +/g, ' ') }, tr: trend(test, prev, cur) }
}

/** The last day this test was held for any of these players. */
export const lastHeld = (lists: Eval[][], test: string) =>
  lists.reduce((m, l) => { const s = testSeries(l, test); const d = s[s.length - 1]?.date ?? ''; return d > m ? d : m }, '')

/** Tests are repeated about every 3 months. */
export const isDue = (last: string, today: string) => !!last && (Date.parse(today) - Date.parse(last)) / 864e5 >= 90

/** Mark items that fit this age (e.g. no endurance mark before 12). */
export const itemsFor = (items: { id: string; name: Text; min?: number }[], age: number | null) => { const b = bandOf(age); return items.filter((i) => (i.min ?? 0) <= b.to) }
