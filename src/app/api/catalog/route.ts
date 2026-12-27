import { readPortal } from "@/lib/portal-catalog";
import { db } from "@/lib/db";
import { services, professionals } from "@/lib/catalog";
import { bookingsEnabled } from "@/lib/booking-config";
export async function GET() {
  try {
    if (!bookingsEnabled()) {
      const key = process.env.MEDICLOUD_API_KEY?.trim();
      return Response.json(
        key
          ? {
              ...(await readPortal(key)),
              portal: true,
              test: key.startsWith("js_test_"),
              demo: false,
            }
          : { services, professionals, demo: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    const available = await db.service.findMany({
      where: { id: { in: services.map((service) => service.id) } },
    });
    return Response.json({
      services: services.flatMap((service) => {
        const row = available.find((item) => item.id === service.id);
        return row ? [{ ...service, ...row, name: service.name }] : [];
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
