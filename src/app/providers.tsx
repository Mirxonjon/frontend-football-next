"use client";

import { useState, type ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { HelmetProvider } from "@/lib/helmet-compat";
import { makeStore } from "@/store/config-store";
import type { Lang } from "@/store/slice/lang";

/** `lang`: read from the cookie by the server, so the first render matches the HTML it sent. */
export default function Providers({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [store] = useState(() => makeStore(lang));
  return (
    <AntdRegistry>
      <HelmetProvider>
        <ReduxProvider store={store}>{children}</ReduxProvider>
      </HelmetProvider>
    </AntdRegistry>
  );
}
