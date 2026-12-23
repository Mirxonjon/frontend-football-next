"use client";

import { useState, type ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider } from "antd";
import enUS from "antd/locale/en_US";
import ruRU from "antd/locale/ru_RU";
import uzUZ from "antd/locale/uz_UZ";
import { HelmetProvider } from "@/lib/helmet-compat";
import { makeStore, useAppSelector } from "@/store/config-store";
import type { Lang } from "@/store/slice/lang";

const ANTD_LOCALE = { uz: uzUZ, ru: ruRU, en: enUS };

/** Ant Design's own words ("No data", the date picker) in the site's language. */
function AntdLang({ children }: { children: ReactNode }) {
  const lang = useAppSelector((state) => state.lang.lang);
  return <ConfigProvider locale={ANTD_LOCALE[lang]}>{children}</ConfigProvider>;
}

/** `lang`: read from the cookie by the server, so the first render matches the HTML it sent. */
export default function Providers({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [store] = useState(() => makeStore(lang));
  return (
    <AntdRegistry>
      <HelmetProvider>
        <ReduxProvider store={store}>
          <AntdLang>{children}</AntdLang>
        </ReduxProvider>
      </HelmetProvider>
    </AntdRegistry>
  );
}
