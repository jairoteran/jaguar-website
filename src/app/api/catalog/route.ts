import { db } from "@/lib/db";
import { services, professionals } from "@/lib/catalog";
import { bookingsEnabled } from "@/lib/booking-config";
export async function GET() {
  if (!bookingsEnabled())
    return Response.json({ services, professionals, demo: true });
  try {
    return Response.json({
      services: await db.service.findMany({
        where: { id: { in: services.map((service) => service.id) } },
      }),
      professionals: await db.professional.findMany(),
      demo: false,
    });
  } catch {
    return Response.json(
      { error: "No se pudo cargar el catálogo." },
      { status: 503 },
    );
  }
}
