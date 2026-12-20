import type { Metadata } from "next";
import { business } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Información legal",
  description: "Datos de contacto e identificación de Jaguar Society Studio.",
  alternates: { canonical: "/informacion-legal" },
};
export default function Information() {
  return (
    <article>
      <h1>Información legal</h1>
      <h2>El estudio</h2>
      <p>
        Nombre comercial: Jaguar Society Studio.
        <br />
        Dirección del establecimiento: {business.address}.<br />
        WhatsApp: {business.phone}.<br />
        Correo: <a href={`mailto:${business.email}`}>{business.email}</a>.
      </p>
      <h2>Identificación pendiente</h2>
      <p>
        Antes de publicar la versión definitiva, el titular debe aportar su
        nombre o razón social, RUC y domicilio legal. El nombre comercial y la
        dirección del establecimiento no sustituyen esa identificación.
      </p>
      <h2>Imágenes y contenidos</h2>
      <p>
        Las imágenes ilustran la propuesta del estudio y pueden no representar
        su local o equipo real. Antes del lanzamiento deben confirmarse los
        permisos comerciales de fotografías, tipografías y demás contenidos.
      </p>
      <h2>Servicios y terceros</h2>
      <p>
        La conexión al proveedor externo de reservas todavía no está integrada.
        Los servicios que requieran permisos, restricciones de edad o
        autorizaciones específicas deben ser revisados por el titular antes de
        promocionarse o contratarse.
      </p>
    </article>
  );
}
