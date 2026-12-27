import type { Metadata } from "next";
import { business } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Condiciones de reserva",
  description:
    "Disponibilidad, confirmación de citas y condiciones pendientes de Jaguar Society Studio.",
  alternates: { canonical: "/condiciones" },
};
export default function Conditions() {
  return (
    <article>
      <h1>Condiciones de reserva</h1>
      <h2>Estado de la agenda</h2>
      <p>
        Mientras el formulario muestre «Agenda pendiente de habilitar», es una
        demostración: no confirma citas ni recibe pagos. Para consultar una
        visita, escribe al estudio. En modo de prueba, Medicloud valida los
        datos sin guardar la cita. Usa datos ficticios.
      </p>
      <h2>Confirmación y precio</h2>
      <p>
        Cuando la agenda esté habilitada, podrás revisar servicio, profesional,
        fecha, hora y total antes de confirmar. Conserva la referencia de tu
        cita confirmada. Si se interrumpe la conexión y tienes dudas, consulta
        al estudio antes de iniciar otra reserva.
      </p>
      <h2>Cambios y cancelaciones</h2>
      <p>
        Las reglas de cancelación, reprogramación, retrasos, inasistencia,
        anticipos, impuestos y devoluciones deben ser confirmadas por el estudio
        antes de activar las reservas. Esta web no realiza cobros ni impone
        penalizaciones en su modo de demostración.
      </p>
      <h2>Membresías</h2>
      <p>
        La consulta de una membresía no constituye una compra. Antes de
        contratar se deben confirmar precio final, vigencia, límites de uso,
        renovación, cancelación y condiciones de cada beneficio directamente con
        el estudio.
      </p>
      <h2>Contacto</h2>
      <p>
        <a href={`mailto:${business.email}`}>{business.email}</a> ·{" "}
        {business.phone}
      </p>
    </article>
  );
}
