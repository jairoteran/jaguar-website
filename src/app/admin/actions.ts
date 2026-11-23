"use server";
import { db } from "@/lib/db";
import { loyaltyConfig } from "@/lib/loyalty";
import { createSession, isAdmin, verifyPassword } from "@/lib/auth";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminResult } from "@/lib/admin";
import { today } from "@/lib/schedule";
const attempts = new Map<string, { count: number; at: number }>();
export async function login(form: FormData) {
  if (!process.env.DATABASE_URL || !process.env.SESSION_SECRET)
    redirect("/admin/login?error=setup");
  const key =
    (await headers()).get("x-forwarded-for")?.split(",")[0] || "local";
  const previous = attempts.get(key);
  if (previous && Date.now() - previous.at < 900000 && previous.count >= 5)
    redirect("/admin/login?error=credentials");
  attempts.set(key, {
    count:
      previous && Date.now() - previous.at < 900000 ? previous.count + 1 : 1,
    at:
      previous?.at && Date.now() - previous.at < 900000
        ? previous.at
        : Date.now(),
  });
  const username = String(form.get("username") || "").slice(0, 100),
    password = String(form.get("password") || "").slice(0, 200);
  let valid = false;
  try {
    const user = await db.admin.findUnique({ where: { username } });
    valid = !!user && verifyPassword(password, user.passwordHash);
  } catch {
    redirect("/admin/login?error=setup");
  }
  if (!valid) redirect("/admin/login?error=credentials");
  attempts.delete(key);
  (await cookies()).set("jaguar-session", createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 28800,
  });
  redirect("/admin");
}
export async function logout() {
  (await cookies()).delete("jaguar-session");
  redirect("/admin/login");
}
async function authorized() {
  if (!(await isAdmin())) redirect("/admin/login");
}
export async function completeVisit(form: FormData): Promise<AdminResult> {
  await authorized();
  const parsed = z.string().min(1).safeParse(form.get("id"));
  if (!parsed.success)
    return { ok: false, message: "No se encontró la reserva." };
  const id = parsed.data;
  try {
    const registered = await db.$transaction(async (tx) => {
      const claimed = await tx.booking.updateMany({
        where: {
          id,
          completed: false,
          status: "PENDING",
          date: {
            lte: new Intl.DateTimeFormat("en-CA", {
              timeZone: "America/Guayaquil",
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            }).format(new Date()),
          },
        },
        data: { completed: true, status: "COMPLETED" },
      });
      if (!claimed.count) return false;
      const booking = await tx.booking.findUniqueOrThrow({ where: { id } });
      const amount = loyaltyConfig().pointsPerVisit;
      await tx.customer.update({
        where: { id: booking.customerId },
        data: { points: { increment: amount } },
      });
      await tx.pointMovement.create({
        data: {
          customerId: booking.customerId,
          amount,
          reason: `Visita completada: ${id}`,
        },
      });
      return true;
    });
    if (!registered)
      return {
        ok: false,
        message: "La visita ya se registró o todavía no puede completarse.",
      };
    revalidatePath("/admin");
    return {
      ok: true,
      message: `Visita registrada. +${loyaltyConfig().pointsPerVisit} puntos.`,
    };
  } catch {
    return {
      ok: false,
      message: "No se pudo registrar la visita. Inténtalo de nuevo.",
    };
  }
}
export async function changeBookingStatus(
  form: FormData,
): Promise<AdminResult> {
  await authorized();
  const parsed = z
    .object({ id: z.string().min(1), status: z.enum(["NO_SHOW", "CANCELLED"]) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return { ok: false, message: "Selecciona un estado válido para la cita." };
  try {
    const result = await db.booking.updateMany({
      where: {
        id: parsed.data.id,
        completed: false,
        status: "PENDING",
        ...(parsed.data.status === "NO_SHOW" ? { date: { lte: today() } } : {}),
      },
      data: { status: parsed.data.status },
    });
    if (!result.count)
      return {
        ok: false,
        message:
          "La cita ya no está pendiente o todavía no puede marcarse como inasistencia.",
      };
    revalidatePath("/admin");
    return {
      ok: true,
      message: `${parsed.data.status === "NO_SHOW" ? "Inasistencia registrada" : "Cita cancelada"}. No se sumaron puntos.`,
    };
  } catch {
    return {
      ok: false,
      message: "No se pudo actualizar la cita. Inténtalo de nuevo.",
    };
  }
}
export async function adjustPoints(form: FormData): Promise<AdminResult> {
  await authorized();
  const d = z
    .object({
      customerId: z.string().min(1),
      amount: z.coerce
        .number()
        .int()
        .min(-1000)
        .max(1000)
        .refine((value) => value !== 0),
      reason: z.string().trim().min(3).max(200),
    })
    .safeParse(Object.fromEntries(form));
  if (!d.success)
    return {
      ok: false,
      message: "Indica un ajuste válido y un motivo de al menos 3 caracteres.",
    };
  try {
    const updated = await db.$transaction(async (tx) => {
      const customer = await tx.customer.updateMany({
        where: {
          id: d.data.customerId,
          points: { gte: Math.max(0, -d.data.amount) },
        },
        data: { points: { increment: d.data.amount } },
      });
      if (customer.count) await tx.pointMovement.create({ data: d.data });
      return customer.count > 0;
    });
    if (!updated)
      return {
        ok: false,
        message:
          "No se pudo ajustar el saldo. Comprueba que el cliente existe y que los puntos no queden en negativo.",
      };
    revalidatePath("/admin");
    return { ok: true, message: "Saldo de puntos actualizado." };
  } catch {
    return {
      ok: false,
      message: "No se pudo guardar el ajuste. Inténtalo de nuevo.",
    };
  }
}
export async function reward(form: FormData): Promise<AdminResult> {
  await authorized();
  const parsed = z.string().min(1).safeParse(form.get("customerId"));
  if (!parsed.success)
    return { ok: false, message: "No se encontró el cliente." };
  const id = parsed.data;
  const threshold = loyaltyConfig().rewardThreshold;
  try {
    const redeemed = await db.$transaction(async (tx) => {
      const eligible = await tx.customer.updateMany({
        where: { id, points: { gte: threshold } },
        data: { points: { decrement: threshold } },
      });
      if (!eligible.count) return false;
      await tx.reward.create({
        data: { customerId: id, description: loyaltyConfig().rewardLabel },
      });
      await tx.pointMovement.create({
        data: {
          customerId: id,
          amount: -threshold,
          reason: "Recompensa registrada",
        },
      });
      return true;
    });
    if (!redeemed)
      return {
        ok: false,
        message: "El cliente todavía no tiene puntos suficientes.",
      };
    revalidatePath("/admin");
    return { ok: true, message: "Canje registrado y puntos descontados." };
  } catch {
    return {
      ok: false,
      message: "No se pudo registrar el canje. Inténtalo de nuevo.",
    };
  }
}
