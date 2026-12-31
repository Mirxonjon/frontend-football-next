"use client";

import { useEffect, useRef, useState } from "react";
import { message } from "antd";
import FT_API from "@/api/api";
import { tokens } from "@/api/tokens";
import { langFromUserModel } from "@/api/userLanguage";
import { langActions } from "@/store/slice/lang";
import { useDispatch, useSelector } from "react-redux";
import { nextPath, welcomePath } from "@/lib/nextPath";
import { authError } from "@/lib/authError";
import s from "./GoogleAuthButton.module.scss";

type GoogleAuthResponse = {
  status_code: number;
  data: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    /** the account was made by this very sign-in */
    isNew?: boolean;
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

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            ux_mode?: "popup" | "redirect";
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              logo_alignment?: "left" | "center";
              width?: number;
              locale?: string;
            }
          ) => void;
        };
      };
    };
  }
}

const GSI_SRC = "https://accounts.google.com/gsi/client";

function loadGsiScript(hl: string): Promise<void> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.google?.accounts?.id) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(
    `script[src^="${GSI_SRC}"]`
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject());
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${GSI_SRC}?hl=${hl}`; // without it the button speaks the language of the browser
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject();
    document.head.appendChild(script);
  });
}

// Google blocks sign-in inside in-app browsers on some phones (Telegram's Mini App is one)
const TG_HINT: Record<string, string> = {
  uz: "Telegram ichida Google bilan kirish ba'zi telefonlarda ishlamaydi. Ishlamasa, email bilan kiring yoki «Telegram bilan kirish»ni tanlang.",
  ru: "Внутри Telegram вход через Google работает не на всех телефонах. Если не получилось, войдите по email или через Telegram.",
  en: "Google sign-in may not work inside Telegram on some phones. If it fails, sign in with email or with Telegram.",
};
// Instagram and Facebook open links (ads too) in their own browser, where Google refuses to sign in
const META_HINT: Record<string, string> = {
  uz: "Instagram yoki Facebook ichida Google bilan kirish ishlamasligi mumkin. Yuqorida email bilan davom eting yoki sahifani Safari yoki Chrome'da oching.",
  ru: "Внутри Instagram и Facebook вход через Google может не работать. Продолжите по email выше или откройте страницу в Safari или Chrome.",
  en: "Google sign-in may not work inside Instagram or Facebook. Continue with email above, or open this page in Safari or Chrome.",
};
const inMeta = () => /Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent);
const inTelegram = () => {
  try {
    return /tgWebAppData/.test(location.hash + (sessionStorage.getItem("__telegram__initParams") || ""));
  } catch {
    return false;
  }
};

type Props = {
  text?: "signin_with" | "signup_with" | "continue_with";
  width?: number;
};

const GoogleAuthButton = ({ text = "continue_with", width = 320 }: Props) => {
  const buttonRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch<any>();
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useSelector((state: any) => state.lang.lang);
  const langRef = useRef(lang);
  langRef.current = lang;
  const [hint, setHint] = useState<Record<string, string> | null>(null);
  useEffect(() => setHint(inTelegram() ? TG_HINT : inMeta() ? META_HINT : null), []);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      console.warn(
        "NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set; Google sign-in disabled"
      );
      return;
    }

    let cancelled = false;
    const hl = lang === "ru" || lang === "en" ? lang : "uz";

    loadGsiScript(hl)
      .then(() => {
        if (cancelled || !buttonRef.current || !window.google) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            try {
              const res = await FT_API.post<GoogleAuthResponse>(
                "/auth/google",
                { idToken: response.credential }
              );
              const accessToken = res.data?.data?.accessToken;
              const refreshToken = res.data?.data?.refreshToken;
              if (accessToken) {
                tokens.save({ accessToken, refreshToken });
                if (res.data?.data?.user) {
                  localStorage.setItem(
                    "user",
                    JSON.stringify(res.data.data.user)
                  );
                  const serverLang = langFromUserModel(
                    (res.data.data.user as any)?.language
                  );
                  if (serverLang) dispatch(langActions.setLang(serverLang));
                }
                window.location.href = res.data.data.isNew ? welcomePath(res.data.data.user?.id) : nextPath();
              } else {
                messageApi.open({
                  type: "error",
                  content: authError({ response: {} }, langRef.current, true),
                });
              }
            } catch (err: any) {
              messageApi.open({
                type: "error",
                content: authError(err, langRef.current, true),
              });
            }
          },
          ux_mode: "popup",
        });

        buttonRef.current.replaceChildren();
        window.google.accounts.id.renderButton(buttonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text,
          shape: "pill",
          logo_alignment: "center",
          width,
          locale: hl,
        });
      })
      .catch(() => {
        console.warn("Failed to load Google Identity Services script");
      });

    return () => {
      cancelled = true;
    };
  }, [text, width, messageApi, lang]);

  return (
    <>
      {contextHolder}
      <div ref={buttonRef} style={{ display: "flex", justifyContent: "center" }} />
      {hint && <p className={s.hint}>{hint[lang] || hint.uz}</p>}
    </>
  );
};

export default GoogleAuthButton;
