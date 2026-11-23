import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { loyaltyConfig } from "@/lib/loyalty";
import { today } from "@/lib/schedule";
import { validAdminDate, type AdminData } from "@/lib/admin";
import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminBrand } from "@/components/admin-brand";
import { redirect } from "next/navigation";
import {
  logout,
  completeVisit,
  adjustPoints,
  reward,
  changeBookingStatus,
} from "./actions";
export const dynamic = "force-dynamic";
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const query = await searchParams;
  const date = validAdminDate(query.date) ? query.date : today();
  let data: AdminData;
  try {
    const [bookings, customers, professionals] = await Promise.all([
      db.booking.findMany({
        where: { date },
        include: { service: true, professional: true },
        orderBy: { time: "asc" },
      }),
      db.customer.findMany({
        include: {
          _count: {
            select: { bookings: { where: { completed: true } }, rewards: true },
          },
          bookings: {
            orderBy: [{ date: "desc" }, { time: "desc" }],
            take: 10,
            include: { service: true },
          },
          movements: { orderBy: { createdAt: "desc" }, take: 5 },
        },
        orderBy: { name: "asc" },
      }),
      db.professional.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
    ]);
    data = {
      professionals,
      bookings: bookings.map((b) => ({
        id: b.id,
        date: b.date,
        time: b.time,
        completed: b.completed,
        status: b.completed ? "COMPLETED" : b.status,
        emailSent: b.emailSent,
        customerId: b.customerId,
        service: {
          name: b.service.name,
          price: b.service.price,
          duration: b.service.duration,
        },
        professional: { id: b.professional.id, name: b.professional.name },
      })),
      customers: customers.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        points: c.points,
        completedVisits: c._count.bookings,
        rewardCount: c._count.rewards,
        appointments: c.bookings.map((b) => ({
          id: b.id,
          date: b.date,
          time: b.time,
          serviceName: b.service.name,
          status: b.completed ? "COMPLETED" : b.status,
        })),
        movements: c.movements.map((m) => ({
          id: m.id,
          amount: m.amount,
          reason: m.reason,
          createdAt: m.createdAt.toISOString(),
        })),
      })),
    };
  } catch {
    return (
      <main className="admin-unavailable">
        <AdminBrand />
        <h1>No pudimos cargar el estudio.</h1>
        <p>Comprueba la conexión de la base de datos y vuelve a intentarlo.</p>
        <Link className="dash-button primary" href={`/admin?date=${date}`}>
          Intentar de nuevo
        </Link>
        <form action={logout}>
          <button className="dash-button">Cerrar sesión</button>
        </form>
      </main>
    );
  }
  return (
    <AdminDashboard
      initialData={data}
      initialDate={date}
      today={today()}
      loyalty={loyaltyConfig()}
      actions={{ completeVisit, adjustPoints, reward, changeBookingStatus }}
      logoutAction={logout}
    />
  );
}
