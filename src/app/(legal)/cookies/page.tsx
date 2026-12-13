import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Cookies y servicios externos | Jaguar Society Studio",
};
export default function CookiesPage() {
  return (
    <article>
      <h1>Cookies y servicios externos</h1>
      <p>Actualizado el 13 de diciembre de 2026.</p>
      <h2>La navegación pública</h2>
      <p>
        Esta versión no incorpora herramientas de analítica, píxeles
        publicitarios ni cookies propias de seguimiento. La animación y el
        formulario de demostración funcionan sin guardar preferencias de
        visitantes en el navegador.
      </p>
      <h2>La sesión del equipo</h2>
      <p>
        Cuando un administrador inicia sesión se utiliza la cookie técnica{" "}
        <code>jaguar-session</code>, propia de esta web, para mantener su acceso
        durante un máximo de ocho horas. Es HttpOnly, SameSite=Lax y Secure en
        producción. Al cerrar sesión se elimina. No se crea por consultar las
        páginas públicas.
      </p>
      <h2>El mapa de Google</h2>
      <p>
        El mapa permanece desconectado hasta que pulsas «Cargar mapa de Google»
        en la sección de contacto. Puedes seguir navegando sin cargarlo. Al
        hacerlo, Google recibe datos técnicos de conexión y puede utilizar
        cookies o tecnologías propias según su configuración. No controlamos
        esos elementos ni fijamos su duración.
      </p>
      <p>
        Puedes cerrar el mapa desde la sección de contacto. Al recargar la
        página vuelve a estar desconectado; no guardamos esa decisión. Cerrar el
        mapa no elimina lo que Google ya haya recibido. Para eliminar cookies
        que un tercero ya haya guardado, utiliza las opciones de privacidad de
        tu navegador.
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
          Uso de cookies de Google
        </a>
      </p>
      <h2>Enlaces a otras plataformas</h2>
      <p>
        WhatsApp e Instagram no se incrustan en la página. Al abrir sus enlaces
        sales hacia esos servicios, que aplican sus propias condiciones de
        privacidad.
      </p>
      <h2>Si añadimos nuevas herramientas</h2>
      <p>
        Antes de incorporar analítica, publicidad o un proveedor de reservas se
        revisarán sus tecnologías. Las opciones de consentimiento que sean
        necesarias permitirán aceptar o rechazar los usos opcionales y cambiar
        la decisión posteriormente. Esta información se actualizará según la
        configuración definitiva.
      </p>
    </article>
  );
}
