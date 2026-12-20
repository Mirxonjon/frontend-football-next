/** Coach Hub's Organization + WebSite structured data, shared by both root layouts. */
export const SITE_URL = process.env.NEXT_PUBLIC_APP_ORIGIN || "https://coaching-center.uz";

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Pro Football",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      description:
        "Futbol murabbiylari uchun mashqlar kutubxonasi, mashgʻulot rejalari, taktik doska, jamoa va davomat — bitta joyda.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Pro Football",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "uz",
    },
  ],
};

/** JSON for a <script type="application/ld+json">: "<" escaped so text from the API can't close the tag. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** Share image of the Murabbiy module (a page's own openGraph replaces the layout's, images included). */
export const PF_OG_IMAGES = [{ url: "/pf-og.png", width: 1200, height: 630 }];
