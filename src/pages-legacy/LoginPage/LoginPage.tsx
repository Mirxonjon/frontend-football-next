"use client";

import FormWrapper from "../../components/ui/FormWrapper/FormWrapper";
import MyButton from "../../components/ui/MyButton/MyButton";
import s from "./LoginPage.module.scss";
import img from "./../../assets/img/bg2.webp";
import { Link } from "@/lib/router-compat";
import { Input, message } from "antd";
import { useState } from "react";
import FT_API from "../../api/api";
import { tokens } from "../../api/tokens";
import { langFromUserModel } from "../../api/userLanguage";
import { langActions } from "../../store/slice/lang";
import { useDispatch } from "react-redux";
import { useLocalizedText } from "../../hook/useLocalizedText";
import { Helmet } from "@/lib/helmet-compat";
import GoogleAuthButton from "@/components/ui/GoogleAuthButton/GoogleAuthButton";
import g from "@/components/ui/GoogleAuthButton/GoogleAuthButton.module.scss";
import { nextPath, useNextQuery } from "@/lib/nextPath";
import { SITE_URL } from "@/lib/siteJsonLd";
import { authError } from "@/lib/authError";
import { useAppSelector } from "@/store/config-store";

type LoginResponse = {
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

const LoginPage = () => {
  const dispatch = useDispatch<any>();
  const [messageApi, contextHolder] = message.useMessage();
  const query = useNextQuery();
  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });
  const changaLang = useLocalizedText();
  const lang = useAppSelector((state: any) => state.lang.lang);

  async function LoginFunc(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const res = await FT_API.post<LoginResponse>(
        "/auth/email/login",
        userData
      );
      const accessToken = res.data?.data?.accessToken;
      const refreshToken = res.data?.data?.refreshToken;

      if (accessToken) {
        tokens.save({ accessToken, refreshToken });
        if (res.data?.data?.user) {
          localStorage.setItem("user", JSON.stringify(res.data.data.user));
          // Sync app language with the server-side preference for this user.
          const serverLang = langFromUserModel(
            (res.data.data.user as any)?.language
          );
          if (serverLang) dispatch(langActions.setLang(serverLang));
        }
        window.location.href = nextPath();
      } else {
        messageApi.open({
          type: "error",
          content: authError(null, lang),
        });
      }
    } catch (err: any) {
      messageApi.open({
        type: "error",
        content: authError(err, lang),
      });
    }
  }

  const content: Record<string, string> = {
    forgot: "Parolni unutdingizmi?",
    forgot_ru: "Забыли пароль?",
    forgot_en: "Forgot your password?",
    forgotText:
      "Pastdagi Google tugmasini bosing va roʻyxatdan oʻtgan emailingizni tanlang. Hisobingiz va barcha maʼlumotlaringiz ochiladi. Shundan keyin eski parol ishlamaydi, har safar Google bilan kirasiz.",
    forgotText_ru:
      "Нажмите кнопку Google ниже и выберите email, на который регистрировались. Откроется ваш аккаунт со всеми данными. Старый пароль после этого не действует, входите через Google.",
    forgotText_en:
      "Press the Google button below and pick the email you signed up with. Your account opens with all its data. The old password stops working after that, so keep signing in with Google.",
    forgotOther:
      "Emailingiz Gmail boʻlmasa (masalan, mail.ru), avval shu email bilan Google hisob oching: accounts.google.com/signup sahifasida «Mavjud emaildan foydalanish»ni tanlang.",
    forgotOther_ru:
      "Если ваша почта не Gmail (например, mail.ru), сначала создайте на неё аккаунт Google: на странице accounts.google.com/signup выберите «Использовать существующий адрес».",
    forgotOther_en:
      "If your email is not Gmail, first create a Google account for it: choose “Use your existing email” at accounts.google.com/signup.",
    or: "yoki",
    or_ru: "или",
    or_en: "or",
    title: "Xush kelibsiz!",
    title_ru: "Добро пожаловать!",
    title_en: "Welcome back!",
    subtitle: "Iltimos, davom etish uchun maʼlumotlarni kiriting!",
    subtitle_ru: "Пожалуйста, введите данные, чтобы продолжить!",
    subtitle_en: "Please enter your details to continue.",
    email: "Emailingizni kiriting",
    email_ru: "Введите электронную почту",
    email_en: "Enter your email",
    password: "Parolni kiriting",
    password_ru: "Введите пароль",
    password_en: "Enter your password",
    login: "Kirish",
    login_ru: "Войти",
    login_en: "Sign in",
    isnew: "Platformamizda yangimisiz?",
    isnew_ru: "Впервые на нашей платформе?",
    isnew_en: "New to our platform?",
    register: "Roʻyxatdan oʻtish",
    register_ru: "Регистрация",
    register_en: "Sign up",
    password_label: "Parol",
    password_label_ru: "Пароль",
    password_label_en: "Password",
  };

  return (
    <>
      <Helmet>
        <title>Kirish — Pro Football</title>
        <meta
          name="description"
          content="Pro Football hisobingizga kiring — futbol murabbiylari uchun mashqlar, mashgʻulot rejalari va taktik doska platformasi."
        />
        <link rel="canonical" href={`${SITE_URL}/login`} />
      </Helmet>
      <FormWrapper
        title={content[changaLang("title")]}
        subTitle={content[changaLang("subtitle")]}
        img={img}
      >
        {contextHolder}
        <form onSubmit={LoginFunc} className={s.form}>
          <div className={s.label}>Email</div>
          <Input
            required
            type="email"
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
            value={userData.password}
            onChange={(e) =>
              setUserData({ ...userData, password: e.target.value })
            }
            className={s.input}
            placeholder={content[changaLang("password")]}
          />
          <details className={s.forgot}>
            <summary>{content[changaLang("forgot")]}</summary>
            <p>{content[changaLang("forgotText")]}</p>
            <p>{content[changaLang("forgotOther")]}</p>
          </details>
          <div className={s.btn}>
            <MyButton>{content[changaLang("login")]}</MyButton>
          </div>
          <div className={g.divider}>{content[changaLang("or")]}</div>
          <div className={g.wrap}>
            <GoogleAuthButton text="signin_with" />
          </div>
          <div className={s.register}>
            {content[changaLang("isnew")]}
            <Link to={"/register" + query}> {content[changaLang("register")]}</Link>
          </div>
        </form>
      </FormWrapper>
    </>
  );
};

export default LoginPage;
