import type { Metadata } from "next";
import { business } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Accesibilidad",
  description:
    "Opciones de navegación y contacto para comunicar barreras de accesibilidad.",
  alternates: { canonical: "/accesibilidad" },
};
export default function Accessibility() {
  return (
    <article>
      <h1>Accesibilidad</h1>
      <p>
        La web permite navegar con teclado, identifica los campos de los
        formularios y ofrece alternativas de contacto. Los elementos decorativos
        no se anuncian como contenido y se respeta la preferencia de movimiento
        reducido del dispositivo.
      </p>
      <h2>Movimiento y navegación</h2>
      <p>
        Activa «Reducir movimiento» en tu dispositivo para limitar animaciones.
        Puedes avanzar por enlaces y controles con Tab, activarlos con Enter y
        cerrar las ventanas con Escape.
      </p>
      <h2>Limitaciones</h2>
      <p>
        No se ha realizado una auditoría independiente ni se declara una
        certificación de conformidad. El mapa y las plataformas externas pueden
        tener limitaciones propias.
      </p>
      <h2>Si algo te impide utilizar la web</h2>
      <p>
        Escríbenos a <a href={`mailto:${business.email}`}>{business.email}</a>{" "}
        indicando la página, el problema y, si puedes, el navegador o
        dispositivo. También puedes consultar los servicios por WhatsApp al{" "}
        {business.phone}.
      </p>
    </article>
  );
}
