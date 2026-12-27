import { z } from "zod";
import { shiftDate } from "./calendar";
import { today, futureSlot } from "./schedule";
import { readPortal, portalUrl } from "./portal-catalog";
import { clientAddress, consumeRateLimit } from "./rate-limit";

const headers = { "Cache-Control": "no-store" };
const failure = (status: number, error: string, reset = false) =>
  Response.json({ error, reset }, { status, headers });
const limits = new Map<string, { count: number; until: number }>();
export async function portalLimit(
  req: Request,
  scope: string,
  limit: number,
  windowMs: number,
) {
  const identifier = scope + ":" + clientAddress(req.headers);
  if (process.env.DATABASE_URL && process.env.SESSION_SECRET)
    return consumeRateLimit(identifier, limit, windowMs);
  // Single-process preview without PostgreSQL.
  const now = Date.now();
  for (const [k, v] of limits) if (v.until <= now) limits.delete(k);
  const entry = limits.get(identifier) ?? { count: 0, until: now + windowMs };
  limits.set(identifier, entry);
  return {
    allowed: ++entry.count <= limit,
    retryAfter: Math.ceil((entry.until - now) / 1000),
  };
}

const slotsSchema = z.object({
  horarios: z.array(
    z.object({
      hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      inicio: z.iso.datetime({ offset: true }),
    }),
  ),
});
export function portalTimes(data: unknown, date: string) {
  const { horarios } = slotsSchema.parse(data);
  return [
    ...new Set(
      horarios.map(({ hora, inicio }) => {
        if (Date.parse(date + "T" + hora + ":00-05:00") !== Date.parse(inicio))
          throw new Error("Hora inconsistente");
        return hora;
      }),
    ),
  ].sort();
}

async function selection(
  key: string,
  serviceId: string,
  professionalId: string,
  date: string,
  refresh = false,
) {
  const { services, professionals, maxDays } = await readPortal(key, refresh);
  const service = services.find((s) => s.id === serviceId);
  const professional = professionals.find((p) => p.id === professionalId);
  const min = today();
  if (
    !service ||
    !professional ||
    !z.iso.date().safeParse(date).success ||
    date < min ||
    date > shiftDate(min, maxDays)
  )
    return null;
  return { service, stylist: Number(professional.id) };
}

export async function portalAvailability(
  key: string,
  serviceId: string,
  professionalId: string,
  date: string,
  req: Request,
) {
  if (!(await portalLimit(req, "availability", 90, 60000)).allowed)
    return failure(429, "Espera un minuto para volver a consultar.");
  const choice = await selection(key, serviceId, professionalId, date);
  if (!choice)
    return failure(400, "Revisa el servicio, el profesional y la fecha.");
  const query = new URLSearchParams({
    servicio: String(choice.service.portalId),
    estilista: String(choice.stylist),
    fecha: date,
  });
  const response = await fetch(portalUrl + "/disponibilidad?" + query, {
    headers: { Authorization: "Bearer " + key },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return failure(503, "No se pudo consultar la agenda.");
  return Response.json(
    {
      slots: portalTimes(await response.json(), date).filter((time) =>
        futureSlot(date, time),
      ),
    },
    { headers },
  );
}

const schema = z.object({
  serviceId: z.string().max(100),
  professionalId: z.string().max(32),
  date: z.iso.date(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d ()-]{7,20}$/)
    .refine((v) => /^\d{7,15}$/.test(v.replace(/\D/g, ""))),
  website: z.literal("").optional(),
  acceptData: z.literal(true),
  test: z.boolean(),
  price: z.number().nonnegative(),
  duration: z.number().int().positive(),
});
const receipt = z.object({
  id: z.union([z.number().int().nonnegative(), z.string().min(1)]),
  prueba: z.boolean().optional(),
});
export async function portalBooking(
  key: string,
  body: unknown,
  token: string | null,
) {
  const parsed = schema.safeParse(body);
  if (!parsed.success || !z.uuid().safeParse(token).success)
    return failure(400, "Revisa los datos y acepta el tratamiento de datos.");
  const d = parsed.data;
  const test = key.startsWith("js_test_");
  if (d.test !== test)
    return failure(409, "La agenda cambió. Vuelve a iniciar la reserva.", true);
  try {
    const choice = await selection(
      key,
      d.serviceId,
      d.professionalId,
      d.date,
      true,
    );
    if (
      !choice ||
      choice.service.price !== d.price ||
      choice.service.duration !== d.duration
    )
      return failure(
        409,
        "Los datos de la cita cambiaron. Vuelve a elegir tu servicio.",
        true,
      );
    if (!futureSlot(d.date, d.time))
      return failure(409, "Esa hora ya pasó. Elige un horario posterior.");
    // Medicloud valida el turno al guardar. Una consulta previa bloquearía un reintento ya aceptado.
    const response = await fetch(portalUrl + "/reservas", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        "Idempotency-Key": token!,
      },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        servicioId: choice.service.portalId,
        estilistaId: choice.stylist,
        inicio: new Date(d.date + "T" + d.time + ":00-05:00").toISOString(),
        nombre: d.name,
        telefono: d.phone,
        aceptaDatos: d.acceptData,
      }),
    });
    if (response.status === 409)
      return failure(409, "Ese horario ya no está disponible. Elige otro.");
    if ([400, 422].includes(response.status))
      return failure(
        400,
        "El portal rechazó los datos. Revisa el teléfono y el horario.",
      );
    if (response.status === 429)
      return failure(429, "Espera un momento antes de volver a intentar.");
    if (!response.ok) throw new Error();
    const saved = receipt.parse(await response.json());
    if ((saved.prueba === true) !== test || (!test && String(saved.id) === "0"))
      throw new Error();
    return Response.json(
      { id: String(saved.id), test, portal: true },
      { status: 201, headers },
    );
  } catch {
    return failure(
      503,
      "No pudimos confirmar el resultado. Reintenta aquí sin cambiar los datos o consulta al estudio.",
    );
  }
}
