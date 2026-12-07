import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Privacidad | Jaguar Society Studio",
};

export default function PrivacyPage() {
  return (
    <article>
      <h1>Tu privacidad</h1>
      <p>Actualizado el 6 de diciembre de 2026.</p>
      <p>
        Esta página explica el funcionamiento de la demostración actual. Los
        datos de contacto del estudio siguen pendientes de completar. La oferta
        de servicios y membresías corresponde a la información facilitada por el
        estudio.
      </p>
      <h2>Quién está detrás de la web</h2>
      <p>
        Jaguar Society Studio es el nombre comercial mostrado. Antes de publicar
        la web definitiva deben incorporarse la identidad o razón social del
        responsable, su domicilio y un correo real para consultas y solicitudes
        sobre datos personales. El correo de ejemplo de la demostración no
        recibe solicitudes.
      </p>
      <h2>Qué datos se utilizan actualmente</h2>
      <p>
        Puedes consultar la web sin crear una cuenta. El formulario de citas es
        una demostración: la confirmación pública está deshabilitada y los datos
        escritos no se envían como una reserva. Evita introducir datos reales en
        esta versión.
      </p>
      <p>
        El servidor que aloje la web puede procesar datos técnicos de conexión,
        como la dirección IP, fecha y recurso solicitado, para servir las
        páginas y gestionar su seguridad. El proveedor y los plazos de sus
        registros deben confirmarse al elegir el alojamiento definitivo.
      </p>
      <h2>Mapa, WhatsApp y otros enlaces</h2>
      <p>
        Google Maps permanece desconectado hasta que pulses «Cargar mapa de
        Google». Esa decisión solo se aplica a la visita actual. Al cargarlo se
        establece una conexión con Google. Al cerrar el mapa se elimina el
        contenido incrustado, pero eso no borra datos ya recibidos por Google.
      </p>
      <p>
        WhatsApp e Instagram se abren únicamente al pulsar sus enlaces. Esos
        servicios gestionan sus propias plataformas y políticas. No envíes
        información sensible a través de mensajes.
      </p>
      <h2>Reservas y fidelidad: siguiente etapa</h2>
      <p>
        La futura conexión al sistema de reservas del estudio aún no está
        integrada. Antes de habilitarla se informará de los datos necesarios,
        finalidades, base jurídica, proveedor, destinatarios, posibles
        transferencias internacionales y plazos de conservación. La información
        de reservas no se utilizará para publicidad sin una base jurídica
        adecuada y una información específica.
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
        El canal real para ejercer estos derechos debe figurar aquí antes de
        recopilar datos de clientes. No se toman decisiones automatizadas sobre
        visitantes en esta demostración.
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
