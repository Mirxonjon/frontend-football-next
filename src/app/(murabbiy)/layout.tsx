import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import PFRoot from "@/pages-legacy/ProFootball/PFRoot";
import "@/pages-legacy/ProFootball/styles.css";
import { BOOT_GUARD } from "@/pages-legacy/ProFootball/bootGuard";
import { earlyScript } from "@/pages-legacy/ProFootball/early";
import { PF_OG_IMAGES, SITE_URL, ldJson, siteJsonLd } from "@/lib/siteJsonLd";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4021/v1/";

/*
 * Root layout of the Murabbiy module (a 1:1 port of Pro Football, see the root CLAUDE.md).
 * Its own <html>: PF's global styles never mix with Coach Hub's, and moving between the two
 * reloads the page. The pages under it only set their metadata; the app picks the tab from the URL.
 */

export const metadata: Metadata = {
  title: {
    default: "Murabbiy — Pro Football",
    template: "%s — Pro Football",
  },
  description:
    "Futbol murabbiylari uchun 460 dan ortiq mashq (chizma va animatsiya bilan), tayyor mashgʻulot va mavsum rejalari, taktik doska, davomat.",
  metadataBase: new URL(SITE_URL),
  applicationName: "Pro Football",
  openGraph: {
    siteName: "Pro Football",
    type: "website",
    locale: "uz_UZ",
    alternateLocale: ["ru_RU"],
    images: PF_OG_IMAGES,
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
        <script dangerouslySetInnerHTML={{ __html: earlyScript(API) }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- this root layout is the module's only document */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geologica:wght@400;500;600;700;800&family=Caveat:wght@600;700&display=swap"
        />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(siteJsonLd) }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_GUARD }} />
        <div id="root">
          <PFRoot />
        </div>
        {children}
      </body>
    </html>
  );
}
