import type { Metadata } from "next";
import { PrivacyButton } from "@/components/privacy-controls";
export const metadata: Metadata = {
  title: "Cookies y servicios externos",
  description:
    "Cómo funcionan el mapa, las preferencias de privacidad y la analítica opcional de Jaguar.",
  alternates: { canonical: "/cookies" },
};
export default function CookiesPage() {
  const analytics = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID || "");
  return (
    <article>
      <h1>Cookies y servicios externos</h1>
      <h2>Funciones esenciales</h2>
      <p>
        Guardamos tu elección de privacidad en el almacenamiento local del
        navegador, con la clave «jaguar-privacy-v1», durante 180 días. No
        contiene un identificador personal. Si el navegador bloquea el
        almacenamiento, la elección funciona durante esta pestaña. Puedes
        cambiarla en cualquier momento.
      </p>
      <PrivacyButton />
      <h2>Sesión del equipo</h2>
      <p>
        La cookie «jaguar-session» mantiene el acceso del administrador durante
        un máximo de ocho horas. Es HttpOnly, SameSite=Lax y Secure en
        producción; se elimina al cerrar sesión. No se crea por consultar la web
        pública.
      </p>
      <h2>Mapa de Google</h2>
      <p>
        El mapa se carga automáticamente al acercarte a Contacto, también en la
        primera visita. Google recibe datos técnicos de conexión y puede
        utilizar cookies o tecnologías propias, según su configuración. No
        controlamos esas tecnologías ni su duración.
      </p>
      <p>
        Puedes desactivarlo con «Solo esenciales», en las preferencias o
        mediante «Cerrar mapa» en Contacto. Guardamos esa elección para futuras
        visitas. Cerrarlo no elimina datos que Google ya recibió ni sus cookies:
        para borrarlas, utiliza las opciones de privacidad del navegador.
      </p>
      <p>
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noreferrer"
        >
          Privacidad de Google
        </a>{" "}
        ·{" "}
        <a
          href="https://policies.google.com/technologies/cookies"
          target="_blank"
          rel="noreferrer"
        >
          Cookies de Google
        </a>
      </p>
      <h2>Analítica opcional</h2>
      {analytics ? (
        <p>
          Google Analytics solo se conecta si activas expresamente la medición
          de visitas en las preferencias. Puede guardar cookies «_ga» y «_ga_…»,
          configuradas con una duración de 180 días que puede renovarse con el
          uso. Medimos visitas a páginas públicas; no enviamos datos de
          formularios, parámetros de URL ni actividad del panel administrativo.
          Las señales de Google y la personalización publicitaria están
          desactivadas. Puedes retirar la autorización para detener nuevos
          envíos y eliminar las cookies de analítica accesibles desde esta web.
          La retirada no borra los datos previamente enviados.
        </p>
      ) : (
        <p>
          No hay analítica configurada en esta versión. No cargamos Google
          Analytics ni píxeles publicitarios. Si se activa una herramienta de
          medición se actualizará esta información y se solicitará tu
          autorización antes de conectarla.
        </p>
      )}
      <h2>Enlaces externos</h2>
      <p>
        WhatsApp e Instagram se abren únicamente al pulsar sus enlaces. Al salir
        hacia esos servicios se aplican sus condiciones de privacidad.
      </p>
    </article>
  );
}
