import test from "node:test";
import assert from "node:assert/strict";
import {
  createPortalReader,
  selectPortalServices,
} from "../src/lib/portal-catalog";
import { memberships } from "../src/lib/memberships";

const service = {
  id: 2,
  nombre: "CORTE JAGUAR",
  total: "10.00",
  precio: "8.70",
  duracionMin: 45,
  incluye: ["Lavado"],
};
test("El catálogo filtra por ID, omite servicios retirados y usa el total con IVA", () => {
  const result = selectPortalServices({
    servicios: [
      { ...service, id: 4, nombre: "EXPERIENCIA VIP" },
      { ...service, id: 99 },
      service,
    ],
  });
  assert.deepEqual(
    result.map((item) => item.name),
    ["Corte Jaguar", "Experiencia Jaguar VIP"],
  );
  assert.equal(result[0].price, 10);
  assert.throws(() =>
    selectPortalServices({ servicios: [{ ...service, total: "" }] }),
  );
});
test("Se reutiliza la consulta durante un minuto y se actualizan precio, duración e inclusiones", async () => {
  let now = 0;
  let count = 0;
  const read = createPortalReader(
    async (_url, options) => {
      assert.equal(
        new Headers(options?.headers).get("authorization"),
        "Bearer test",
      );
      count++;
      return Response.json({
        estilistas: [],
        diasMax: 45,
        servicios: [
          now
            ? {
                ...service,
                total: "12.50",
                duracionMin: 50,
                incluye: ["Bebida"],
              }
            : service,
        ],
      });
    },
    () => now,
  );
  await Promise.all([read("test"), read("test")]);
  now = 59999;
  assert.equal((await read("test")).services[0].price, 10);
  assert.equal(count, 1);
  now++;
  const [updated] = (await read("test")).services;
  assert.equal(updated.price, 12.5);
  assert.equal(updated.duration, 50);
  assert.deepEqual(updated.benefits, ["Bebida"]);
  assert.equal(count, 2);
});
test("Un fallo del portal no genera un precio ficticio y permite reintentar", async () => {
  let fail = true;
  const read = createPortalReader(async () =>
    fail
      ? new Response(null, { status: 503 })
      : Response.json({ estilistas: [], diasMax: 45, servicios: [service] }),
  );
  await assert.rejects(read("test"));
  fail = false;
  assert.equal((await read("test")).services.length, 1);
});
test("Las cuotas de los seis planes se mantienen independientes del portal", () => {
  assert.deepEqual(
    Object.fromEntries(memberships.map((p) => [p.id, p.price])),
    {
      "essential-1": 17.99,
      "essential-2": 25,
      signature: 30,
      "essential-vip": 34,
      black: 30,
      society: 68,
    },
  );
});
