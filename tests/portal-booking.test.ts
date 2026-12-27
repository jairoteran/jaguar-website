import { futureSlot } from "../src/lib/schedule";
import { test } from "node:test";
import assert from "node:assert/strict";
import { portalBooking, portalTimes } from "../src/lib/portal-booking";
import { portalCatalog } from "../src/lib/portal-catalog";

test("El catálogo usa los profesionales y el plazo publicados por Medicloud", () => {
  const catalog = portalCatalog({
    servicios: [],
    estilistas: [{ id: 5, nombre: "Profesional" }],
    diasMax: 21,
  });
  assert.equal(catalog.maxDays, 21);
  assert.equal(catalog.professionals[0].id, "5");
  assert.throws(() => portalCatalog({ servicios: [] }));
});
test("La hora de Ambato coincide con el inicio UTC y no se duplican turnos", () => {
  const slot = { hora: "09:30", inicio: "2026-12-23T14:30:00.000Z" };
  assert.deepEqual(portalTimes({ horarios: [slot, slot] }, "2026-12-23"), [
    "09:30",
  ]);
  assert.throws(() => portalTimes({ horarios: [slot] }, "2026-12-24"));
  assert.deepEqual(portalTimes({ horarios: [] }, "2026-12-23"), []);
});
test("No se envía nada sin consentimiento, sin clave de reintento o tras un cambio de modo", async () => {
  const body = {
    serviceId: "corte",
    professionalId: "1",
    test: true,
    price: 10,
    duration: 45,
    date: "2026-12-23",
    time: "09:30",
    name: "Ejemplo",
    phone: "0990000000",
    acceptData: true,
  };
  const id = crypto.randomUUID();
  assert.equal(
    (await portalBooking("invalid", { ...body, acceptData: false }, id)).status,
    400,
  );
  assert.equal((await portalBooking("invalid", body, null)).status, 400);
  assert.equal((await portalBooking("invalid", body, id)).status, 409);
});

test("Solo se ofrecen horas posteriores al momento actual en Ecuador", () => {
  const now = Date.parse("2026-12-22T19:00:00Z");
  assert.equal(futureSlot("2026-12-22", "13:30", now), false);
  assert.equal(futureSlot("2026-12-22", "14:00", now), false);
  assert.equal(futureSlot("2026-12-22", "14:30", now), true);
  assert.equal(futureSlot("2026-12-23", "09:30", now), true);
});
