import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jaguar Society Studio",
    short_name: "Jaguar",
    lang: "es-EC",
    start_url: "/",
    display: "browser",
    background_color: "#0b0c0c",
    theme_color: "#0b0c0c",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
