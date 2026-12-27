import { portalBooking, portalLimit } from "@/lib/portal-booking";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { slotsFor, overlaps } from "@/lib/schedule";
import { sendConfirmation } from "@/lib/email";
import { bookingsEnabled } from "@/lib/booking-config";
import { clientAddress, consumeRateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-body";
const schema = z.object({
  website: z.string().max(0).optional(),
  serviceId: z.string().max(100),
  professionalId: z.string().max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2).max(100),
  phone: z.string().regex(/^[+\d ()-]{7,20}$/),
  email: z.email().max(200),
});
export async function POST(req: Request) {
  const key = process.env.MEDICLOUD_API_KEY?.trim();
  if (!key && !bookingsEnabled())
    return Response.json(
      {
        error:
          "Las reservas aún no están habilitadas. Estamos preparando la agenda del estudio.",
      },
      { status: 503 },
    );
  const origin = req.headers.get("origin");
  const expectedOrigin = process.env.APP_ORIGIN || new URL(req.url).origin;
  if (
    origin !== expectedOrigin &&
    !(
      !process.env.APP_ORIGIN &&
      key?.startsWith("js_test_") &&
      /^http:\/\/(localhost|127\.0\.0\.1):3000$/.test(origin ?? "")
    )
  )
    return Response.json(
      { error: "Origen de solicitud no permitido." },
      { status: 403 },
    );
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return Response.json(
      { error: "Formato de solicitud no permitido." },
      { status: 415 },
    );
  let body: unknown;
  try {
    const throttle = key
      ? await portalLimit(req, "booking", 10, 3600000)
      : await consumeRateLimit(
          `booking:${clientAddress(req.headers)}`,
          10,
          3600000,
        );
    if (!throttle.allowed)
      return Response.json(
        { error: "Demasiados intentos. Inténtalo más tarde." },
        {
          status: 429,
          headers: { "Retry-After": String(throttle.retryAfter) },
        },
      );
    body = await readJsonBody(req);
  } catch (error) {
    const oversized =
      error instanceof Error && error.message === "BODY_TOO_LARGE";
    return Response.json(
      {
        error: oversized
          ? "La solicitud es demasiado grande."
          : "La agenda no está disponible. Inténtalo más tarde.",
      },
      { status: oversized ? 413 : 503 },
    );
  }
  if (key) return portalBooking(key, body, req.headers.get("Idempotency-Key"));
  const parsed = schema.safeParse(body);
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
