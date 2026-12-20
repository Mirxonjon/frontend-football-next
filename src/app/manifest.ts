import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pro Football — Futbol murabbiylari platformasi",
    short_name: "Pro Football",
    description:
      "Futbol murabbiylari uchun mashqlar kutubxonasi, mashgʻulot rejalari, taktik doska, jamoa va davomat — bitta joyda.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#16a34a",
    lang: "uz",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
