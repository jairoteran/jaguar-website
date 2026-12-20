import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = { robots: { index: false, follow: true } };
export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <main className="legal-page">
      <Link className="legal-brand" href="/#inicio">
        JAGUAR <small>SOCIETY STUDIO</small>
      </Link>
      <div className="legal-draft">
        Versión de demostración · Información pendiente de completar antes del
        lanzamiento.
      </div>
      {children}
      <nav aria-label="Navegación legal">
        <Link href="/#inicio">Página principal</Link>
        <Link href="/privacidad">Privacidad</Link>
        <Link href="/cookies">Cookies y servicios externos</Link>
        <Link href="/condiciones">Condiciones de reserva</Link>
        <Link href="/informacion-legal">Información legal</Link>
        <Link href="/accesibilidad">Accesibilidad</Link>
      </nav>
    </main>
  );
}
