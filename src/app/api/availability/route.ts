import { db } from "@/lib/db";
import { slotsFor, overlaps } from "@/lib/schedule";
import { services } from "@/lib/catalog";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const date = q.get("date") || "";
  const professionalId = q.get("professional") || "";
  const serviceId = q.get("service") || "";
  if (process.env.BOOKINGS_ENABLED !== "true" || !process.env.DATABASE_URL) {
    const s = services.find((s) => s.id === serviceId);
    return Response.json({
      slots: s ? slotsFor(date, s.duration) : [],
      demo: true,
    });
  }
  try {
    const service = await db.service.findUnique({ where: { id: serviceId } });
    if (!service) return Response.json({ slots: [] });
    const bookings = await db.booking.findMany({
      where: { date, professionalId },
      include: { service: true },
    });
    return Response.json({
      slots: slotsFor(date, service.duration).filter(
        (t) =>
          !bookings.some((b) =>
            overlaps(t, service.duration, b.time, b.service.duration),
          ),
      ),
      demo: false,
    });
  } catch {
    return Response.json(
      { error: "No se pudo consultar la disponibilidad." },
      { status: 503 },
    );
  }
}
