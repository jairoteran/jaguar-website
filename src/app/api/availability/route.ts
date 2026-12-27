import { db } from "@/lib/db";
import { slotsFor, overlaps } from "@/lib/schedule";
import { services } from "@/lib/catalog";
import { portalAvailability } from "@/lib/portal-booking";
import { bookingsEnabled } from "@/lib/booking-config";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const date = q.get("date") || "";
  const professionalId = q.get("professional") || "";
  const serviceId = q.get("service") || "";
  try {
    const key = process.env.MEDICLOUD_API_KEY?.trim();
    if (key)
      return await portalAvailability(
        key,
        serviceId,
        professionalId,
        date,
        req,
      );
    if (!bookingsEnabled()) {
      const s = services.find((s) => s.id === serviceId);
      return Response.json({
        slots: s ? slotsFor(date, s.duration) : [],
        demo: true,
      });
    }
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      date.length > 10 ||
      serviceId.length > 100 ||
      professionalId.length > 100
    )
      return Response.json({ slots: [] });
    const professional = await db.professional.findUnique({
      where: { id: professionalId },
    });
    if (!professional) return Response.json({ slots: [] });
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
