"use client";

import { useSelector } from "react-redux";
import { Result } from "antd";
import { ArrowRightOutlined, ToolOutlined } from "@ant-design/icons";
import { Link } from "@/lib/router-compat";
import s from "./SectionSoon.module.scss";

const TITLES = {
  masterclass: ["Masterklasslar ish jarayonida", "Мастер-классы в разработке", "Masterclasses are in progress"],
  courses: ["Kurslar ish jarayonida", "Курсы в разработке", "Courses are in progress"],
  market: ["Market ish jarayonida", "Маркет в разработке", "Market is in progress"],
};

/** "In progress" page of a section that is switched off in lib/features. */
const SectionSoon = ({ section }: { section: keyof typeof TITLES }) => {
  const [uz, ru, en] = TITLES[section];
  const lang = useSelector((state: any) => state.lang.lang);
  const t = (uz: string, ru: string, en: string): string =>
    lang === "ru" ? ru : lang === "en" ? en : uz;

  return (
    <Result
      className={s.soon}
      icon={<ToolOutlined />}
      title={
        <h1>{t(uz, ru, en)}</h1>
      }
      subTitle={t(
        "Bu boʻlimni tayyorlayapmiz, tez orada ochiladi. Hozircha tayyor mashqlardan foydalaning.",
        "Мы готовим этот раздел, скоро он откроется. А пока пользуйтесь готовыми упражнениями.",
        "We are preparing this section and it will open soon. Meanwhile, use the ready drills."
      )}
      extra={
        <Link to="/drills" className={s.link}>
          {t("Mashqlarni koʻrish", "Посмотреть упражнения", "Browse drills")}
          <ArrowRightOutlined />
        </Link>
      }
    />
  );
};

export default SectionSoon;
