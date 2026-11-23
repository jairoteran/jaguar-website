import { services, professionals } from "./catalog";
import {
  shiftAdminDate,
  type AdminData,
  type AdminLoyalty,
  type AdminResult,
  type AdminActions,
} from "./admin";

export function previewAdminData(date: string): AdminData {
  const names = [
    "Alex Rivera",
    "Daniel Mora",
    "Andrés Vega",
    "Nicolás Cruz",
    "Mateo López",
    "Gabriel Soto",
  ];
  const points = [45, 50, 15, 0, 35, 60];
  const data: AdminData = {
    professionals: professionals.map(({ id, name }) => ({ id, name })),
    customers: names.map((name, index) => ({
      id: `example-customer-${index}`,
      name,
      email: `cliente${index + 1}@jaguar.example`,
      phone: `09X XXX 010${index}`,
      points: points[index],
      completedVisits: Math.floor(points[index] / 5),
      rewardCount: index === 1 ? 1 : 0,
      appointments: [],
      movements: points[index]
        ? [
            {
              id: `example-movement-${index}`,
              amount: 5,
              reason: "Visita completada",
              createdAt: `${shiftAdminDate(date, -index - 1)}T17:00:00.000Z`,
            },
          ]
        : [],
    })),
    bookings: [
      "10:00",
      "10:30",
      "11:30",
      "12:00",
      "14:00",
      "15:00",
      "16:00",
      "17:00",
    ].map((time, index) => ({
      id: `example-booking-${index}`,
      date,
      time,
      customerId: `example-customer-${index % names.length}`,
      completed: index < 2,
      status: index < 2 ? "COMPLETED" : "PENDING",
      emailSent: index !== 4,
      service: {
        name: services[index % services.length].name,
        price: services[index % services.length].price,
        duration: services[index % services.length].duration,
      },
      professional: {
        id: professionals[index % professionals.length].id,
        name: professionals[index % professionals.length].name,
      },
    })),
  };
  data.customers.forEach((customer) => {
    customer.appointments = data.bookings
      .filter((b) => b.customerId === customer.id)
      .map((b) => ({
        id: b.id,
        date: b.date,
        time: b.time,
        serviceName: b.service.name,
        status: b.status,
      }));
  });
  return data;
}

export function applyPreviewAction(
  data: AdminData,
  action: keyof AdminActions,
  form: FormData,
  loyalty: AdminLoyalty,
  today: string,
): { data: AdminData; result: AdminResult } {
  const fail = (message: string) => ({ data, result: { ok: false, message } });
  const id = String(
    form.get(
      action === "completeVisit" || action === "changeBookingStatus"
        ? "id"
        : "customerId",
    ) || "",
  );
  const booking =
    action === "completeVisit" || action === "changeBookingStatus"
      ? data.bookings.find((item) => item.id === id)
      : undefined;
  const customerId = booking?.customerId ?? id;
  const customer = data.customers.find((item) => item.id === customerId);
  if (!customer) return fail("No se encontró el cliente.");
  if (action === "changeBookingStatus") {
    const status = form.get("status");
    if (status !== "NO_SHOW" && status !== "CANCELLED")
      return fail("Selecciona un estado válido para la cita.");
    if (
      !booking ||
      booking.completed ||
      booking.status !== "PENDING" ||
      (status === "NO_SHOW" && booking.date > today)
    )
      return fail(
        "La cita ya no está pendiente o todavía no puede marcarse como inasistencia.",
      );
    return {
      data: {
        ...data,
        bookings: data.bookings.map((b) =>
          b.id === id ? { ...b, status } : b,
        ),
        customers: data.customers.map((c) => ({
          ...c,
          appointments: c.appointments.map((b) =>
            b.id === id ? { ...b, status } : b,
          ),
        })),
      },
      result: {
        ok: true,
        message:
          (status === "NO_SHOW"
            ? "Inasistencia registrada"
            : "Cita cancelada") + ". No se sumaron puntos.",
      },
    };
  }
  let amount = 0;
  let reason = "";
  if (action === "completeVisit") {
    if (
      !booking ||
      booking.completed ||
      booking.status !== "PENDING" ||
      booking.date > today
    )
      return fail("Esta visita ya se registró o todavía no puede completarse.");
    amount = loyalty.pointsPerVisit;
    reason = "Visita completada";
  } else if (action === "reward") {
    if (customer.points < loyalty.rewardThreshold)
      return fail("El cliente todavía no tiene puntos suficientes.");
    amount = -loyalty.rewardThreshold;
    reason = "Recompensa registrada";
  } else {
    amount = Number(form.get("amount"));
    reason = String(form.get("reason") || "").trim();
    if (
      !Number.isInteger(amount) ||
      !amount ||
      Math.abs(amount) > 1000 ||
      reason.length < 3 ||
      reason.length > 200
    )
      return fail(
        "Indica un ajuste válido y un motivo de al menos 3 caracteres.",
      );
    if (customer.points + amount < 0)
      return fail("El ajuste dejaría el saldo de puntos en negativo.");
  }
  const updated: AdminData = {
    ...data,
    bookings: data.bookings.map((item) =>
      action === "completeVisit" && item.id === id
        ? { ...item, completed: true, status: "COMPLETED" }
        : item,
    ),
    customers: data.customers.map((item) =>
      item.id !== customerId
        ? item
        : {
            ...item,
            points: item.points + amount,
            appointments: item.appointments.map((b) =>
              action === "completeVisit" && b.id === id
                ? { ...b, status: "COMPLETED" }
                : b,
            ),
            completedVisits:
              item.completedVisits + (action === "completeVisit" ? 1 : 0),
            rewardCount: item.rewardCount + (action === "reward" ? 1 : 0),
            movements: [
              {
                id: `example-${Date.now()}`,
                amount,
                reason,
                createdAt: new Date().toISOString(),
              },
              ...item.movements,
            ].slice(0, 5),
          },
    ),
  };
  return {
    data: updated,
    result: {
      ok: true,
      message:
        action === "completeVisit"
          ? `Visita registrada. +${amount} puntos.`
          : action === "reward"
            ? "Canje registrado y puntos descontados."
            : "Saldo de puntos actualizado.",
    },
  };
}
