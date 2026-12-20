import type { Metadata } from "next";
import { Suspense } from "react";
import { PrivacyControls } from "@/components/privacy-controls";
import { siteOrigin } from "@/lib/site-origin";
import localFont from "next/font/local";
import "./globals.css";
import "./redesign.css";
import "./booking-enhancements.css";
import "./brand-intro.css";
import "./home-unified.css";
import "./booking-dialog.css";
import "./section-balance.css";
import "./privacy.css";
import "./memberships.css";
import "./dialog-motion.css";
import "./immersive.css";
import "./editorial-home.css";
import "./kinetic-home.css";
import "./premium-finish.css";
import "./offer-showcase.css";
import "./jaguar-cinematic.css";
import "./brand-typography.css";
import "./membership-finishes.css";
import "./production.css";

const megante = localFont({
  src: "./fonts/megante.ttf",
  variable: "--font-megante",
  display: "swap",
  weight: "400",
});
const raleway = localFont({
  src: [
    { path: "./fonts/raleway-Regular.ttf", weight: "400" },
    { path: "./fonts/raleway-Medium.ttf", weight: "500" },
    { path: "./fonts/raleway-SemiBold.ttf", weight: "600" },
    { path: "./fonts/raleway-Bold.ttf", weight: "700" },
  ],
  variable: "--font-raleway",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin() || "http://localhost:3000"),
  title: {
    default: "Jaguar Society Studio | Estilo con carácter",
    template: "%s | Jaguar Society Studio",
  },
  alternates: { canonical: "/" },
  robots: { index: !!siteOrigin(), follow: true },
  openGraph: {
    type: "website",
    locale: "es_EC",
    siteName: "Jaguar Society Studio",
    title: "Jaguar Society Studio",
    description:
      "Barbería, estilo y cuidado personal. Descubre nuestros servicios, membresías y espacios.",
    url: "/",
    images: [
      {
        url: "/images/jaguar-social.jpg",
        width: 1200,
        height: 630,
        alt: "Jaguar Society Studio · El estilo es tu instinto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/jaguar-social.jpg"],
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  description:
    "Un espacio para el estilo, la precisión y el cuidado personal. Descubre la experiencia Jaguar Society Studio y reserva tu próximo ritual.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${megante.variable} ${raleway.variable}`}>
      <body>
        {children}
        <Suspense fallback={null}>
          <PrivacyControls />
        </Suspense>
      </body>
    </html>
  );
}
