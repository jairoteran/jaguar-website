import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { slotsFor, overlaps } from "@/lib/schedule";
import { sendConfirmation } from "@/lib/email";
const schema = z.object({
  serviceId: z.string().max(100),
  professionalId: z.string().max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2).max(100),
  phone: z.string().regex(/^[+\d ()-]{7,20}$/),
  email: z.email().max(200),
});
export async function POST(req: Request) {
  if (process.env.BOOKINGS_ENABLED !== "true" || !process.env.DATABASE_URL)
    return Response.json(
      {
        error:
          "Las reservas aún no están habilitadas. Estamos preparando la agenda del estudio.",
      },
      { status: 503 },
    );
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin)
    return Response.json(
      { error: "Origen de solicitud no permitido." },
      { status: 403 },
    );
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return Response.json(
      { error: "Formato de solicitud no permitido." },
      { status: 415 },
    );
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: "Revisa los datos del formulario." },
      { status: 400 },
    );
  const d = parsed.data;
  try {
    const booking = await db.$transaction(
      async (tx) => {
        const service = await tx.service.findUnique({
          where: { id: d.serviceId },
        });
        const professional = await tx.professional.findUnique({
          where: { id: d.professionalId },
        });
        if (
          !service ||
          !professional ||
          !slotsFor(d.date, service.duration).includes(d.time)
        )
          throw new Error("UNAVAILABLE");
        const existing = await tx.booking.findMany({
          where: { date: d.date, professionalId: d.professionalId },
          include: { service: true },
        });
        if (
          existing.some((b) =>
            overlaps(d.time, service.duration, b.time, b.service.duration),
          )
        )
          throw new Error("UNAVAILABLE");
        const customer = await tx.customer.upsert({
          where: { email: d.email.toLowerCase() },
          update: { name: d.name, phone: d.phone },
          create: {
            name: d.name,
            phone: d.phone,
            email: d.email.toLowerCase(),
          },
        });
        return tx.booking.create({
          data: {
            serviceId: d.serviceId,
            professionalId: d.professionalId,
            date: d.date,
            time: d.time,
            customerId: customer.id,
          },
          include: { service: true, professional: true },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    let emailSent = false;
    try {
      emailSent = await sendConfirmation({
        ...d,
        service: booking.service.name,
        professional: booking.professional.name,
      });
      if (emailSent)
        await db.booking.update({
          where: { id: booking.id },
          data: { emailSent: true },
        });
    } catch {
      /* Booking is saved even when the provider is unavailable. */
    }
    return Response.json({ id: booking.id, emailSent }, { status: 201 });
  } catch (error) {
    const conflict =
      (error instanceof Error && error.message === "UNAVAILABLE") ||
      (error instanceof Prisma.PrismaClientKnownRequestError &&
        ["P2002", "P2034"].includes(error.code));
    return Response.json(
      {
        error: conflict
          ? "Ese horario acaba de ocuparse. Selecciona otra hora."
          : "No se pudo guardar la reserva. Inténtalo de nuevo.",
      },
      { status: conflict ? 409 : 503 },
    );
  }
}
