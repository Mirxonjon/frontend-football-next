type Lang = "uz" | "ru" | "en";

const TEXT = {
  badLogin: {
    uz: "Email yoki parol notoʻgʻri. Google bilan roʻyxatdan oʻtgan boʻlsangiz, pastdagi Google tugmasini bosing.",
    ru: "Неверный email или пароль. Если вы регистрировались через Google, нажмите кнопку Google ниже.",
    en: "Wrong email or password. If you signed up with Google, use the Google button below.",
  },
  exists: {
    uz: "Bu email bilan hisob bor. «Kirish» sahifasidan kiring.",
    ru: "Аккаунт с этим email уже есть. Войдите на странице «Войти».",
    en: "An account with this email already exists. Sign in instead.",
  },
  closed: {
    uz: "Bu hisob yopilgan.",
    ru: "Этот аккаунт отключён.",
    en: "This account is deactivated.",
  },
  tooMany: {
    uz: "Juda koʻp urinish. 15 daqiqadan keyin qayta urinib koʻring.",
    ru: "Слишком много попыток. Попробуйте через 15 минут.",
    en: "Too many attempts. Try again in 15 minutes.",
  },
  manyAccounts: {
    uz: "Hozir juda koʻp yangi hisob ochildi. Bir soatdan keyin urinib koʻring yoki Google bilan kiring.",
    ru: "Сейчас создано слишком много новых аккаунтов. Попробуйте через час или войдите через Google.",
    en: "Too many new accounts right now. Try again in an hour or sign in with Google.",
  },
  email: {
    uz: "Email notoʻgʻri yozilgan. Masalan: ism@gmail.com",
    ru: "Email написан неверно. Например: name@gmail.com",
    en: "The email is not valid. Example: name@gmail.com",
  },
  password: {
    uz: "Parol 8 tadan 128 tagacha belgidan iborat boʻlsin.",
    ru: "Пароль должен содержать от 8 до 128 символов.",
    en: "The password must be 8 to 128 characters long.",
  },
  name: {
    uz: "Ism va familiyani tekshiring: har biri 100 belgidan oshmasin.",
    ru: "Проверьте имя и фамилию: не длиннее 100 символов каждое.",
    en: "Check your first and last name: up to 100 characters each.",
  },
  google: {
    uz: "Google bilan kirib boʻlmadi. Qayta urinib koʻring yoki email bilan kiring.",
    ru: "Не удалось войти через Google. Попробуйте ещё раз или войдите по email.",
    en: "Google sign-in failed. Try again or sign in with email.",
  },
  offline: {
    uz: "Serverga ulanib boʻlmadi. Internetni tekshirib, qayta urinib koʻring.",
    ru: "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.",
    en: "Cannot reach the server. Check your internet and try again.",
  },
  unknown: {
    uz: "Xatolik yuz berdi. Birozdan keyin qayta urinib koʻring.",
    ru: "Произошла ошибка. Попробуйте чуть позже.",
    en: "Something went wrong. Try again in a moment.",
  },
};

/** What to tell a coach whose sign-in or sign-up failed: the server answers in English only. */
export function authError(err: any, lang: string, google = false): string {
  const status = err?.response?.status;
  const said = String(err?.response?.data?.error?.message ?? err?.response?.data?.message ?? "").toLowerCase();
  const key: keyof typeof TEXT =
    !err?.response ? (err?.request ? "offline" : "unknown")
    : status === 429 ? (said.includes("new accounts") ? "manyAccounts" : "tooMany")
    : said.includes("deactivated") ? "closed"
    : google ? "google"
    : status === 401 ? "badLogin"
    : status === 409 ? "exists"
    : status === 400 && said.startsWith("email") ? "email"
    : status === 400 && said.startsWith("password") ? "password"
    : status === 400 && /^(first|last)name/.test(said) ? "name"
    : "unknown";
  return TEXT[key][(["uz", "ru", "en"].includes(lang) ? lang : "uz") as Lang];
}
