"use client";

import { useEffect, useState } from "react";
import { Input, Spin, message } from "antd";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import {
  fetchAcademyMembers,
  setAcademyMembers,
  fetchAcademyStatus,
} from "@/store/academy/academySlice";
import s from "./AcademyPage.module.scss";

export default function AcademyPage() {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useAppSelector((st) => st.lang.lang);
  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);
  const { members, loading, error, saving, status } = useAppSelector(
    (st) => st.academy
  );

  const [text, setText] = useState("");

  useEffect(() => {
    dispatch(fetchAcademyMembers());
    dispatch(fetchAcademyStatus());
  }, [dispatch]);

  useEffect(() => {
    setText(members.map((m) => m.email).join("\n"));
  }, [members]);

  const handleSave = async () => {
    const emails = Array.from(
      new Set(
        text
          .split(/[\n,;]+/)
          .map((e) => e.trim().toLowerCase())
          .filter(Boolean)
      )
    );
    try {
      await dispatch(setAcademyMembers(emails)).unwrap();
      await dispatch(fetchAcademyStatus());
      messageApi.success(t("Saqlandi", "Сохранено"));
    } catch (e: any) {
      messageApi.error(
        /401|unauth/i.test(String(e))
          ? t("Tizimga kiring", "Войдите в систему")
          : /email/i.test(String(e))
            ? t("Email xato kiritilgan", "Неверный email")
            : t("Saqlab bo'lmadi", "Не удалось сохранить")
      );
    }
  };

  return (
    <div className={s.page}>
      {contextHolder}
      <header className={s.header}>
        <h1 className={s.title}>{t("Akademiya", "Академия")}</h1>
        <p className={s.subtitle}>
          {t(
            "Pro obunangizni yordamchi murabbiylarga email orqali ulashing.",
            "Поделитесь Pro-подпиской с ассистентами по email."
          )}
        </p>
      </header>

      {status && status.sharedWithMe > 0 && (
        <div className={s.statusBanner}>
          {t(
            "Sizga boshqa murabbiy obunasi ochilgan ✓",
            "Вам открыта подписка другого тренера ✓"
          )}
        </div>
      )}

      <p className={s.intro}>
        {t(
          "Obunangiz shu murabbiylarga ham ochiladi. Har qatorga bitta email yozing (ular ilovada shu email bilan ro'yxatdan o'tishi kerak).",
          "Ваша подписка откроется этим тренерам. По одному email в строке (они должны зарегистрироваться с этим email)."
        )}
      </p>

      {loading ? (
        <div className={s.center}>
          <Spin size="large" />
        </div>
      ) : error && /401|unauth/i.test(error) ? (
        <div className={s.notice}>
          {t(
            "Akademiyani boshqarish uchun tizimga kiring.",
            "Войдите, чтобы управлять академией."
          )}
        </div>
      ) : (
        <>
          <label className={s.label}>
            {t("Akademiya murabbiylari", "Тренеры академии")}
          </label>
          <Input.TextArea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            placeholder={"assistant1@example.com\nassistant2@example.com"}
            className={s.textarea}
          />
          <div className={s.footer}>
            <span className={s.count}>
              {members.length} {t("murabbiy ulangan", "тренеров подключено")}
            </span>
            <button
              type="button"
              className={s.save}
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? t("Saqlanmoqda…", "Сохранение…") : t("Saqlash", "Сохранить")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
