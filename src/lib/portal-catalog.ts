import { z } from "zod";
import { services } from "./catalog";

const catalog = z.object({
  servicios: z.array(
    z.object({
      id: z.number().int(),
      nombre: z.string().trim().min(1),
      duracionMin: z.number().int().positive(),
      total: z.union([
        z.string().regex(/^\d+(?:\.\d{1,2})?$/),
        z.number().nonnegative(),
      ]),
      incluye: z.array(z.string()),
    }),
  ),
  nota: z.string().optional(),
});

export function selectPortalServices(payload: unknown) {
  const { servicios, nota } = catalog.parse(payload);
  return services.flatMap((local) => {
    const item = servicios.find((row) => row.id === local.portalId);
    if (!item) return [];
    const price = Number(item.total);
    if (!Number.isFinite(price)) throw new Error("Precio inválido");
    const name =
      local.portalId === 4
        ? "Experiencia Jaguar VIP"
        : item.nombre ===
            local.name.toUpperCase().normalize("NFD").replace(/\p{M}/gu, "")
          ? local.name
          : item.nombre;
    const benefits = item.incluye.filter(Boolean);
    if (
      nota
        ?.toLowerCase()
        .includes("todos los servicios incluyen asesoría de imagen")
    )
      benefits.unshift("Asesoría de imagen");
    return [{ ...local, name, price, duration: item.duracionMin, benefits }];
  });
}

export const portalUrl = "https://jaguar.medicloud.ec/v1/integracion";
const staffSchema = z.object({
  estilistas: z.array(
    z.object({
      id: z.number().int().positive(),
      nombre: z.string().trim().min(1),
    }),
  ),
  diasMax: z.number().int().nonnegative(),
});
export function portalCatalog(payload: unknown) {
  const { estilistas, diasMax } = staffSchema.parse(payload);
  return {
    services: selectPortalServices(payload),
    professionals: estilistas.map((p) => ({
      id: String(p.id),
      name: p.nombre,
      specialty: "",
    })),
    maxDays: diasMax,
  };
}
type PortalCatalog = ReturnType<typeof portalCatalog>;

export function createPortalReader(request: typeof fetch, now = Date.now) {
  let cached: { until: number; items: PortalCatalog } | undefined;
  let pending: Promise<PortalCatalog> | undefined;
  return async function read(key: string, refresh = false) {
    if (!refresh && cached && now() < cached.until) return cached.items;
    if (!pending) {
      pending = request(portalUrl + "/catalogo", {
        headers: { Authorization: "Bearer " + key },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      })
        .then(async (response) => {
          if (!response.ok) throw new Error("Catálogo no disponible");
          const items = portalCatalog(await response.json());
          cached = { items, until: now() + 60_000 };
          return items;
        })
        .finally(() => {
          pending = undefined;
        });
    }
    return pending;
  };
}
export const readPortal = createPortalReader(fetch);
