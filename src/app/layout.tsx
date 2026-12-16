import type { Metadata } from "next";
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
  title: "Jaguar Society Studio | Estilo con carácter",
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
      <body>{children}</body>
    </html>
  );
}
