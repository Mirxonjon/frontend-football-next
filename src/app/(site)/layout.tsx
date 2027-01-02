import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/assets/scss/main.scss";
import "@/components/ui/Container/Container.scss";
import "@/components/ui/Header/Header.scss";
import "@/components/ui/Footer/Footer.scss";
import "@/components/ui/LangChange/LangChange.scss";
import "@/components/ui/NotificationBell/NotificationBell.scss";
import { cookies } from "next/headers";
import localFont from "next/font/local";
import Providers from "../providers";
import { LANG_COOKIE, asLang } from "@/store/slice/lang";
import { TG_TO_MURABBIY } from "@/lib/telegramHome";
import { PF_OG_IMAGES, SITE_URL, ldJson, siteJsonLd } from "@/lib/siteJsonLd";

// The site is drawn in Inter; serve it ourselves (it was never loaded, so Macs fell back to Times).
// Not preloaded: a page downloads only the weights it uses.
const inter = localFont({
  src: [
    { path: "../../assets/fonts/Inter-Regular.woff2", weight: "400" },
    { path: "../../assets/fonts/Inter-Medium.woff2", weight: "500" },
    { path: "../../assets/fonts/Inter-SemiBold.woff2", weight: "600" },
    { path: "../../assets/fonts/Inter-Bold.woff2", weight: "700" },
    { path: "../../assets/fonts/Inter-ExtraBold.woff2", weight: "800" },
  ],
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

const API_ORIGIN = new URL(process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.profootball.uz/v1/").origin;


export const metadata: Metadata = {
  title: {
    default: "Pro Football — Futbol murabbiylari platformasi",
    template: "%s — Pro Football",
  },
  description:
    "Futbol murabbiylari uchun mashqlar kutubxonasi, mashgʻulot rejalari, taktik doska, jamoa va davomat — bitta joyda.",
  metadataBase: new URL(SITE_URL),
  applicationName: "Pro Football",
  keywords: [
    "futbol murabbiy",
    "futbol akademiya",
    "futbol mashqlari",
    "mashgʻulot",
    "taktik doska",
    "coaching center",
    "futbol taktika",
  ],
  // No site-wide canonical here — that would force every page to declare
  // the homepage as its own canonical, which makes Google collapse them
  // and rank /plans, /masterclass, etc. as the homepage. Each route
  // page.tsx should set its own canonical if it needs one; otherwise
  // Next.js leaves it absent and Google uses the request URL.
  openGraph: {
    title: "Pro Football — Futbol murabbiylari platformasi",
    description:
      "Futbol murabbiylari uchun mashqlar kutubxonasi, mashgʻulot rejalari, taktik doska, jamoa va davomat — bitta joyda.",
    // Intentionally NO `url` here — same canonical reasoning as above. Per-page
    // metadata can override it; otherwise crawlers use the request URL.
    siteName: "Pro Football",
    type: "website",
    locale: "uz_UZ",
    images: PF_OG_IMAGES,
  },
  twitter: {
    card: "summary_large_image",
    title: "Pro Football",
    description: "Futbol murabbiylari uchun taʼlim platformasi.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

// Site-wide structured data. Static — no API needed — so it's safe to
// emit on every page. Google uses this for the knowledge panel, the
// logo in search results, and the sitelinks search box.

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = asLang((await cookies()).get(LANG_COOKIE)?.value) ?? "uz";
  return (
    <html lang={lang} className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TG_TO_MURABBIY }} />
        {/* A language picked before it was kept in a cookie: copy it there and reload once,
            before React starts, so the page comes drawn in it (no mismatch, no flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var l=localStorage.getItem("lang");if(/^(uz|ru|en)$/.test(l)&&l!==document.documentElement.lang&&!/(^|; )${LANG_COOKIE}=/.test(document.cookie)){document.cookie="${LANG_COOKIE}="+l+"; path=/; max-age=31536000; samesite=lax";location.reload()}}catch(e){}})()`,
          }}
        />
        {/* Pre-warm the TCP/TLS handshake for the two hosts that block the
            hero render: the API (covers, lesson data) and the GCS bucket
            that serves the hero video. Saves ~100-300 ms on LCP. */}
        <link rel="preconnect" href={API_ORIGIN} crossOrigin="" />
        <link rel="dns-prefetch" href={API_ORIGIN} />
        <link rel="preconnect" href="https://storage.googleapis.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://storage.googleapis.com" />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ldJson(siteJsonLd) }}
        />
        <Providers lang={lang}>{children}</Providers>
      </body>
    </html>
  );
}
