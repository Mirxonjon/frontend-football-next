"use client";

import FormWrapper from "../../components/ui/FormWrapper/FormWrapper";
import MyButton from "../../components/ui/MyButton/MyButton";
import s from "./RegisterPage.module.scss";
import img from "./../../assets/img/bg1.webp";
import { Link, useNavigate } from "@/lib/router-compat";
import { useState } from "react";
import { Alert, Input, message } from "antd";
import FT_API from "../../api/api";
import { tokens } from "../../api/tokens";
import { langFromUserModel } from "../../api/userLanguage";
import { langActions } from "../../store/slice/lang";
import { useDispatch } from "react-redux";
import { useLocalizedText } from "../../hook/useLocalizedText";
import { Helmet } from "@/lib/helmet-compat";
import GoogleAuthButton from "@/components/ui/GoogleAuthButton/GoogleAuthButton";
import g from "@/components/ui/GoogleAuthButton/GoogleAuthButton.module.scss";
import { nextPath, useNextQuery, welcomePath } from "@/lib/nextPath";
import { SITE_URL } from "@/lib/siteJsonLd";
import { authError } from "@/lib/authError";
import { useAppSelector } from "@/store/config-store";

type RegisterResponse = {
  status_code: number;
  data: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    user: {
      id: number;
      phone: string | null;
      email: string;
      firstName: string;
      lastName: string;
      avatarUrl: string | null;
      isVerified: boolean;
    };
  };
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const [messageApi, contextHolder] = message.useMessage();
  const query = useNextQuery();

  const changaLang = useLocalizedText();
  const lang = useAppSelector((state: any) => state.lang.lang);
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  // the email is taken and the password typed is not the account's: a note that stays, with the way in
  const [taken, setTaken] = useState(false);

  /** Saves the session the server answered with; false when it sent none. */
  function enter(res: { data?: RegisterResponse }, path: (id?: number) => string) {
    const d = res.data?.data;
    if (!d?.accessToken) return false;
    tokens.save({ accessToken: d.accessToken, refreshToken: d.refreshToken });
    if (d.user) {
      localStorage.setItem("user", JSON.stringify(d.user));
      const serverLang = langFromUserModel((d.user as any)?.language);
      if (serverLang) dispatch(langActions.setLang(serverLang));
    }
    window.location.href = path(d.user?.id);
    return true;
  }

  async function RegisterFunc(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTaken(false);

    try {
      const res = await FT_API.post<RegisterResponse>(
        "/auth/email/register",
        userData
      );
      if (!enter(res, welcomePath)) {
        messageApi.open({
          type: "error",
          content: authError(null, lang),
        });
      }
    } catch (err: any) {
      // a coach who already has an account came back to this page: the same email and password sign them in
      if (err?.response?.status === 409) {
        try {
          const res = await FT_API.post<RegisterResponse>("/auth/email/login", {
            email: userData.email,
            password: userData.password,
            // a wrong password here is no dead session: the API client must not send the coach off to /login
          }, { _retry: true } as any);
          if (enter(res, () => nextPath())) return;
        } catch (e2: any) {
          if (e2?.response?.status !== 401) err = e2; // too many attempts, no connection: say that
        }
        if (err?.response?.status === 409) return setTaken(true);
      }
      messageApi.open({
        type: "error",
        content: authError(err, lang),
      });
    }
  }

  const content: Record<string, string> = {
    or: "yoki",
    or_ru: "или",
    or_en: "or",
    title: "Xush kelibsiz!",
    title_ru: "Добро пожаловать!",
    title_en: "Welcome!",
    subtitle:
      "Kuchli futbol mashgʻulotlari va taktikalardan foydalangan holda yuqori marralarni zabt eting!",
    subtitle_ru:
      "Доберитесь до вершины, используя мощную футбольную подготовку и тактику!",
    subtitle_en:
      "Reach the top with strong football training and tactics!",
    email: "Emailingizni kiriting",
    email_ru: "Введите электронную почту",
    email_en: "Enter your email",
    password: "Kamida 8 ta belgi",
    password_ru: "Не менее 8 символов",
    password_en: "At least 8 characters",
    lastname: "Familiyangizni kiriting",
    lastname_ru: "Введите свою фамилию",
    lastname_en: "Enter your last name",
    lastname_label: "Familiya",
    lastname_label_ru: "Фамилия",
    lastname_label_en: "Last name",
    name: "Ismingizni kiriting",
    name_ru: "Введите своё имя",
    name_en: "Enter your first name",
    name_label: "Ism",
    name_label_ru: "Имя",
    name_label_en: "First name",
    password_label: "Parol",
    password_label_ru: "Пароль",
    password_label_en: "Password",
    login: "Kirish",
    login_ru: "Войти",
    login_en: "Sign in",
    isodd: "Platformamizda roʻyxatdan oʻtganmisiz?",
    isodd_ru: "Вы зарегистрированы на нашей платформе?",
    isodd_en: "Already have an account?",
    taken: "Bu email bilan hisobingiz bor",
    taken_ru: "Аккаунт с этим email уже есть",
    taken_en: "You already have an account with this email",
    takenText:
      "Lekin parol mos kelmadi. Parolni tekshirib qayta kiring yoki pastdagi Google tugmasini bosib shu emailni tanlang: hisobingiz ochiladi.",
    takenText_ru:
      "Но пароль не подошёл. Проверьте пароль и войдите, или нажмите кнопку Google ниже и выберите этот email: аккаунт откроется.",
    takenText_en:
      "But the password did not match. Check the password and sign in, or press the Google button below and pick this email: your account will open.",
    register: "Roʻyxatdan oʻtish",
    register_ru: "Регистрация",
    register_en: "Sign up",
  };

  return (
    <>
      <Helmet>
        <title>Roʻyxatdan oʻtish — Pro Football</title>
        <meta
          name="description"
          content="Pro Football platformasida roʻyxatdan oʻting va futbol murabbiylari uchun mashqlar, mashgʻulot rejalari va taktik doskaga ega boʻling."
        />
        <link rel="canonical" href={`${SITE_URL}/register`} />
      </Helmet>

      <FormWrapper
        title={content[changaLang("title")]}
        subTitle={content[changaLang("subtitle")]}
        img={img}
      >
        {contextHolder}
        <form onSubmit={RegisterFunc} className={s.form}>
          {taken && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
              message={content[changaLang("taken")]}
              description={
                <>
                  {content[changaLang("takenText")]}{" "}
                  <Link to={"/login" + query}>{content[changaLang("login")]}</Link>
                </>
              }
            />
          )}
          <div className={s.label}>{content[changaLang("name_label")]}</div>
          <Input
            required
            value={userData.firstName}
            onChange={(e) =>
              setUserData({ ...userData, firstName: e.target.value })
            }
            className={s.input}
            placeholder={content[changaLang("name")]}
          />

          <div className={s.label}>{content[changaLang("lastname_label")]}</div>
          <Input
            required
            value={userData.lastName}
            onChange={(e) =>
              setUserData({ ...userData, lastName: e.target.value })
            }
            className={s.input}
            placeholder={content[changaLang("lastname")]}
          />

          <div className={s.label}>Email</div>
          <Input
            type="email"
            required
            value={userData.email}
            onChange={(e) =>
              setUserData({ ...userData, email: e.target.value })
            }
            className={s.input}
            placeholder={content[changaLang("email")]}
          />

          <div className={s.label}>{content[changaLang("password_label")]}</div>
          <Input.Password
            required
            minLength={8}
            maxLength={128}
            value={userData.password}
            onChange={(e) =>
              setUserData({ ...userData, password: e.target.value })
            }
            className={s.input}
            placeholder={content[changaLang("password")]}
          />

          <div className={s.btn}>
            <MyButton>{content[changaLang("register")]}</MyButton>
          </div>
          <div className={g.divider}>{content[changaLang("or")]}</div>
          <div className={g.wrap}>
            <GoogleAuthButton text="signup_with" />
          </div>
          <div className={s.register}>
            {content[changaLang("isodd")]}
            <Link to={"/login" + query}> {content[changaLang("login")]}</Link>
          </div>
        </form>
      </FormWrapper>
    </>
  );
};

export default RegisterPage;
