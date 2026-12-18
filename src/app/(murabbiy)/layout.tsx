import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import PFRoot from "@/pages-legacy/ProFootball/PFRoot";
import "@/pages-legacy/ProFootball/styles.css";

/*
 * Root layout of the Murabbiy module (a 1:1 port of Pro Football, see the root CLAUDE.md).
 * Its own <html>: PF's global styles never mix with Coach Hub's, and moving between the two
 * reloads the page. The pages under it only set their metadata; the app picks the tab from the URL.
 */
const SITE_URL =
  process.env.NEXT_PUBLIC_APP_ORIGIN || "https://coaching-center.uz";

export const metadata: Metadata = {
  title: {
    default: "Murabbiy — Coach Hub",
    template: "%s — Coach Hub",
  },
  description:
    "Futbol murabbiylari uchun 300 dan ortiq mashq (chizma va animatsiya bilan), tayyor mashgʻulot va mavsum rejalari, taktik doska, davomat.",
  metadataBase: new URL(SITE_URL),
  applicationName: "Coach Hub",
  openGraph: {
    siteName: "Coach Hub",
    type: "website",
    locale: "uz_UZ",
    alternateLocale: ["ru_RU"],
    images: [{ url: "/pf-og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0F4A33",
};

export default function MurabbiyLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- this root layout is the module's only document */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geologica:wght@400;500;600;700;800&family=Caveat:wght@600;700&display=swap"
        />
      </head>
      <body>
        <div id="root">
          <PFRoot />
        </div>
        {children}
      </body>
    </html>
  );
}
