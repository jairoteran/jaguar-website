import type { Metadata } from "next";
import { business } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Privacidad",
  description:
    "Información sobre datos de contacto, reservas y derechos de privacidad en Jaguar Society Studio.",
  alternates: { canonical: "/privacidad" },
};

export default function PrivacyPage() {
  return (
    <article>
      <h1>Tu privacidad</h1>
      <p>Actualizado el 22 de diciembre de 2026.</p>
      <p>
        Esta página explica el funcionamiento de la web y de su agenda. La
        oferta de servicios y membresías corresponde a la información facilitada
        por el estudio.
      </p>
      <h2>Quién está detrás de la web</h2>
      <p>
        Jaguar Society Studio es el nombre comercial mostrado. Antes de publicar
        la web definitiva deben incorporarse la identidad o razón social del
        responsable y su domicilio legal.
      </p>
      <p>
        Contacto del estudio:{" "}
        <a href={`mailto:${business.email}`}>{business.email}</a>. WhatsApp:{" "}
        {business.phone}. Puedes consultar por estos medios el uso de tus datos
        o solicitar el ejercicio de tus derechos.
      </p>
      <h2>Qué datos se utilizan actualmente</h2>
      <p>
        Puedes consultar la web sin crear una cuenta. El formulario de citas es
        una demostración cuando muestra «Agenda pendiente de habilitar»: en ese
        modo la confirmación está deshabilitada y los datos escritos no se
        envían como una reserva. Evita introducir datos reales en la
        demostración.
      </p>
      <p>
        El servidor que aloje la web puede procesar datos técnicos de conexión,
        como la dirección IP, fecha y recurso solicitado, para servir las
        páginas y gestionar su seguridad. El proveedor y los plazos de sus
        registros deben confirmarse al elegir el alojamiento definitivo.
      </p>
      <h2>Mapa, WhatsApp y otros enlaces</h2>
      <p>
        Google Maps se carga automáticamente al acercarte a Contacto, incluida
        la primera visita. Google recibe datos técnicos y puede usar sus propias
        tecnologías. Puedes pulsar «Cerrar mapa» para retirar el contenido
        incrustado; eso no borra datos ya recibidos por Google. Guardamos tu
        elección de privacidad durante 180 días.
      </p>
      <p>
        WhatsApp e Instagram se abren únicamente al pulsar sus enlaces. Esos
        servicios gestionan sus propias plataformas y políticas. No envíes
        información sensible a través de mensajes.
      </p>
      <h2>Preferencias y medición</h2>
      <p>
        Guardamos las preferencias de privacidad durante 180 días en el
        navegador. La analítica, si se configura, solo se activa mediante tu
        autorización expresa y puede desactivarse en las preferencias. Consulta
        los detalles en <a href="/cookies">Cookies y servicios externos</a>.
      </p>
      <h2>Reservas con Medicloud</h2>
      <p>
        Cuando eliges un servicio, consultamos profesionales y horarios en
        Medicloud. Al enviar el formulario con tu autorización, compartimos tu
        nombre, teléfono, servicio, profesional y hora con Medicloud para
        gestionar tu cita. En modo de prueba se envían los datos para validarlos
        sin crear una cita. Usa datos ficticios en ese modo. La información de
        reservas no se utilizará para publicidad sin una base jurídica adecuada
        y una información específica.
      </p>
      <h2>Tus derechos</h2>
      <p>
        La normativa ecuatoriana contempla derechos sobre tus datos, incluidos
        acceso, rectificación, actualización, eliminación, oposición,
        portabilidad y limitación, cuando correspondan. Si un tratamiento se
        basa en tu consentimiento, puedes revocarlo. También puedes presentar
        una reclamación ante la Superintendencia de Protección de Datos
        Personales.
      </p>
      <p>
        Escribe a <a href={`mailto:${business.email}`}>{business.email}</a>{" "}
        indicando tu solicitud. No envíes documentos de identidad ni información
        sensible sin que sea necesario para tramitarla. No se toman decisiones
        automatizadas sobre visitantes.
      </p>
      <h2>Qué falta antes del lanzamiento</h2>
      <p>
        El estudio debe confirmar el responsable y su contacto, alojamiento,
        proveedor de reservas, bases jurídicas, conservación de datos y
        procedimiento de atención de derechos. Este borrador debe actualizarse
        con esos datos antes de abrir las reservas al público.
      </p>
    </article>
  );
}
