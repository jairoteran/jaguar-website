import type { Metadata } from "next";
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
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
