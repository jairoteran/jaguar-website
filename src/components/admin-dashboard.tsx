"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarDays,
  LayoutDashboard,
  Users,
  Gift,
  LogOut,
  ExternalLink,
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  Clock,
  X,
  Menu,
  RotateCcw,
  ArrowUpRight,
  CircleHelp,
  SlidersHorizontal,
} from "lucide-react";
import { AdminBrand } from "./admin-brand";
import {
  bookingStatusLabels,
  adminInitials,
  formatAdminDate,
  money,
  searchAdminText,
  shiftAdminDate,
  type AdminActions,
  type AdminBooking,
  type AdminCustomer,
  type AdminData,
  type AdminLoyalty,
  type AdminResult,
} from "@/lib/admin";
import { applyPreviewAction } from "@/lib/admin-preview";

type View = "overview" | "agenda" | "customers" | "loyalty";
type Operation = keyof AdminActions;
type RunAction = (operation: Operation, form: FormData) => Promise<boolean>;
const navigation = [
  { id: "overview" as const, label: "Resumen", icon: LayoutDashboard },
  { id: "agenda" as const, label: "Agenda", icon: CalendarDays },
  { id: "customers" as const, label: "Clientes", icon: Users },
  { id: "loyalty" as const, label: "Fidelidad", icon: Gift },
];
const titles: Record<View, string> = {
  overview: "El día, en orden.",
  agenda: "Agenda del estudio.",
  customers: "Tus clientes.",
  loyalty: "Jaguar Society.",
};

function customerForm(id: string) {
  const form = new FormData();
  form.set("customerId", id);
  return form;
}

function CustomerProfile({
  customer,
  loyalty,
  preview,
  busy,
  run,
}: {
  customer: AdminCustomer;
  loyalty: AdminLoyalty;
  preview: boolean;
  busy: boolean;
  run: RunAction;
}) {
  const eligible = customer.points >= loyalty.rewardThreshold;
  return (
    <section
      className="dash-card customer-profile"
      id="customer-profile"
      aria-label={`Ficha de ${customer.name}`}
    >
      <div className="profile-heading">
        <span className="dash-avatar large">
          {adminInitials(customer.name)}
        </span>
        <div>
          <p className="dash-kicker">FICHA DEL CLIENTE</p>
          <h2>{customer.name}</h2>
        </div>
      </div>
      <div className="profile-contact">
        {preview ? (
          <>
            <span>{customer.email}</span>
            <span>{customer.phone}</span>
          </>
        ) : (
          <>
            <a href={`mailto:${customer.email}`}>{customer.email}</a>
            <a href={`tel:${customer.phone.replace(/[^+\d]/g, "")}`}>
              {customer.phone}
            </a>
          </>
        )}
      </div>
      <div className="profile-numbers">
        <div>
          <strong>{customer.completedVisits}</strong>
          <span>Visitas completadas</span>
        </div>
        <div>
          <strong>{customer.rewardCount}</strong>
          <span>Canjes registrados</span>
        </div>
      </div>
      <div className="profile-loyalty">
        <div className="dash-card-heading">
          <h3>Saldo Society</h3>
          <span>
            <strong>{customer.points}</strong> puntos
          </span>
        </div>
        <progress
          max={loyalty.rewardThreshold}
          value={Math.min(customer.points, loyalty.rewardThreshold)}
          aria-label={`Progreso hacia ${loyalty.rewardThreshold} puntos`}
        />
        <p>
          {eligible
            ? "Puede canjear su recompensa."
            : `Faltan ${loyalty.rewardThreshold - customer.points} puntos para su recompensa.`}
        </p>
        <div className="reward-box">
          <Gift size={19} />
          <span>
            {loyalty.rewardLabel}
            <small>
              Se descuentan {loyalty.rewardThreshold} puntos al canjear.
            </small>
          </span>
        </div>
        <button
          className="dash-button primary full"
          disabled={!eligible || busy}
          onClick={() => void run("reward", customerForm(customer.id))}
        >
          Canjear {loyalty.rewardThreshold} puntos
        </button>
      </div>
      <details className="points-adjustment">
        <summary>
          <SlidersHorizontal size={16} />
          Ajustar puntos
        </summary>
        <p>Usa un número positivo para sumar o uno negativo para descontar.</p>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            if (await run("adjustPoints", new FormData(form))) form.reset();
          }}
        >
          <input type="hidden" name="customerId" value={customer.id} />
          <label>
            Puntos
            <input
              name="amount"
              type="number"
              min={-1000}
              max={1000}
              step={1}
              required
              placeholder="Ej. 5 o -5"
            />
          </label>
          <label>
            Motivo
            <input
              name="reason"
              required
              minLength={3}
              maxLength={200}
              placeholder="Describe el motivo del ajuste"
            />
          </label>
          <button className="dash-button" disabled={busy}>
            Guardar ajuste
          </button>
        </form>
      </details>
      <div className="profile-history customer-appointments">
        <h3>Citas recientes</h3>
        {!customer.appointments.length ? (
          <p className="dash-muted">Todavía no hay citas.</p>
        ) : (
          <ul>
            {customer.appointments.map((booking) => (
              <li key={booking.id}>
                <div>
                  <span>{booking.serviceName}</span>
                  <small>
                    {formatAdminDate(booking.date)} · {booking.time}
                  </small>
                </div>
                <span className={"dash-status " + booking.status.toLowerCase()}>
                  {bookingStatusLabels[booking.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="profile-history">
        <h3>Últimos movimientos</h3>
        {!customer.movements.length ? (
          <p className="dash-muted">Todavía no hay movimientos de puntos.</p>
        ) : (
          <ul>
            {customer.movements.map((movement) => (
              <li key={movement.id}>
                <div>
                  <span>{movement.reason}</span>
                  <small>
                    {new Intl.DateTimeFormat("es-EC", {
                      day: "numeric",
                      month: "short",
                      timeZone: "America/Guayaquil",
                    }).format(new Date(movement.createdAt))}
                  </small>
                </div>
                <strong>
                  {movement.amount > 0 ? "+" : ""}
                  {movement.amount}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function AdminDashboard({
  initialData,
  initialDate,
  today,
  loyalty,
  preview = false,
  actions,
  logoutAction,
}: {
  initialData: AdminData;
  initialDate: string;
  today: string;
  loyalty: AdminLoyalty;
  preview?: boolean;
  actions?: AdminActions;
  logoutAction?: () => Promise<void>;
}) {
  const router = useRouter();
  const [view, setView] = useState<View>("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [previewData, setPreviewData] = useState(initialData);
  const [previewDate, setPreviewDate] = useState(initialDate);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [professional, setProfessional] = useState("all");
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(
    initialData.customers[0]?.id ?? "",
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<AdminResult | null>(null);
  const data = preview ? previewData : initialData;
  const date = preview ? previewDate : initialDate;
  const dateBookings = data.bookings.filter((booking) => booking.date === date);
  const completed = dateBookings.filter(
    (booking) => booking.status === "COMPLETED",
  ).length;
  const readyCustomers = data.customers.filter(
    (customer) => customer.points >= loyalty.rewardThreshold,
  );
  const normalizedSearch = searchAdminText(search.trim());
  const filteredBookings = dateBookings.filter((booking) => {
    const customer = data.customers.find(
      (item) => item.id === booking.customerId,
    );
    return (
      (!normalizedSearch ||
        searchAdminText(
          `${customer?.name} ${customer?.email} ${customer?.phone} ${booking.service.name}`,
        ).includes(normalizedSearch)) &&
      (professional === "all" || booking.professional.id === professional) &&
      (status === "all" || booking.status === status)
    );
  });
  const filteredCustomers = data.customers.filter(
    (customer) =>
      (!normalizedSearch ||
        searchAdminText(
          `${customer.name} ${customer.email} ${customer.phone}`,
        ).includes(normalizedSearch)) &&
      (!eligibleOnly || customer.points >= loyalty.rewardThreshold),
  );
  const selected =
    filteredCustomers.find((customer) => customer.id === selectedId) ??
    filteredCustomers[0];
  const weekDay = new Date(`${date}T12:00:00Z`).getUTCDay();
  const monday = shiftAdminDate(date, -(weekDay === 0 ? 6 : weekDay - 1));
  const week = Array.from({ length: 7 }, (_, index) =>
    shiftAdminDate(monday, index),
  );

  function navigate(next: View) {
    setView(next);
    setMobileMenu(false);
    setSearch("");
    setStatus("all");
    setProfessional("all");
    setEligibleOnly(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function changeDate(next: string) {
    if (preview) setPreviewDate(next);
    else
      router.push(`/admin?date=${encodeURIComponent(next)}`, { scroll: false });
  }
  async function run(operation: Operation, form: FormData) {
    if (busy) return false;
    setBusy(true);
    setNotice(null);
    try {
      let result: AdminResult;
      if (preview) {
        const update = applyPreviewAction(
          data,
          operation,
          form,
          loyalty,
          today,
        );
        setPreviewData(update.data);
        result = update.result;
      } else if (actions) {
        result = await actions[operation](form);
        if (result.ok) router.refresh();
      } else {
        result = { ok: false, message: "No se pudo realizar la operación." };
      }
      setNotice(result);
      return result.ok;
    } catch {
      setNotice({
        ok: false,
        message: "No se pudo guardar el cambio. Inténtalo de nuevo.",
      });
      return false;
    } finally {
      setBusy(false);
    }
  }
  function openCustomer(id: string) {
    navigate("customers");
    setSelectedId(id);
  }
  function visitForm(booking: AdminBooking) {
    const form = new FormData();
    form.set("id", booking.id);
    return form;
  }

  const agendaTable = (
    <div className="dash-table-scroll">
      <table className="dash-table">
        <thead>
          <tr>
            <th>Hora</th>
            <th>Cliente</th>
            <th>Servicio</th>
            <th>Estado</th>
            <th>
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredBookings.map((booking) => {
            const customer = data.customers.find(
              (item) => item.id === booking.customerId,
            );
            return (
              <tr key={booking.id}>
                <td className="booking-time">
                  <strong>{booking.time}</strong>
                  <small>{booking.service.duration} min</small>
                </td>
                <td>
                  <button
                    className="table-customer"
                    onClick={() => openCustomer(booking.customerId)}
                  >
                    <span className="dash-avatar">
                      {adminInitials(customer?.name ?? "Cliente")}
                    </span>
                    <span>
                      <strong>{customer?.name ?? "Cliente"}</strong>
                      <small>{customer?.phone}</small>
                    </span>
                  </button>
                </td>
                <td>
                  <strong>{booking.service.name}</strong>
                  <small>{booking.professional.name}</small>
                </td>
                <td>
                  <span
                    className={"dash-status " + booking.status.toLowerCase()}
                  >
                    {booking.status === "COMPLETED" ? (
                      <Check size={12} />
                    ) : (
                      <Clock size={12} />
                    )}{" "}
                    {bookingStatusLabels[booking.status]}
                  </span>
                  {!booking.emailSent && (
                    <small className="email-warning">Correo sin enviar</small>
                  )}
                </td>
                <td>
                  {booking.status === "PENDING" ? (
                    <div className="booking-row-actions">
                      <button
                        className="dash-button small"
                        disabled={busy || booking.date > today}
                        onClick={() =>
                          void run("completeVisit", visitForm(booking))
                        }
                      >
                        {booking.date > today ? "Próxima" : "Completar"}
                      </button>
                      <select
                        aria-label={
                          "Cambiar estado de la cita de " +
                          (customer?.name ?? "cliente") +
                          " a las " +
                          booking.time
                        }
                        value=""
                        disabled={busy}
                        onChange={(event) => {
                          const form = visitForm(booking);
                          form.set("status", event.target.value);
                          void run("changeBookingStatus", form);
                        }}
                      >
                        <option value="" disabled>
                          Más opciones
                        </option>
                        <option value="NO_SHOW" disabled={booking.date > today}>
                          No asistió
                        </option>
                        <option value="CANCELLED">Cancelar cita</option>
                      </select>
                    </div>
                  ) : (
                    <span className="row-completed">
                      {booking.status === "COMPLETED" ? (
                        <Check size={16} />
                      ) : (
                        <span className="dash-muted">
                          Sin puntos adicionales
                        </span>
                      )}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!filteredBookings.length && (
        <div className="dash-empty">
          <CalendarDays size={30} strokeWidth={1.3} />
          <h3>
            {dateBookings.length
              ? "Sin coincidencias."
              : "Un día sin reservas."}
          </h3>
          <p>
            {dateBookings.length
              ? "Prueba otro nombre o cambia los filtros."
              : `No hay citas para el ${formatAdminDate(date)}.`}
          </p>
          {date !== today && (
            <button
              className="dash-button small"
              onClick={() => changeDate(today)}
            >
              Volver a hoy
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${mobileMenu ? "menu-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <Link
            href={preview ? "/admin/preview" : "/admin"}
            aria-label="Jaguar, panel del estudio"
          >
            <AdminBrand light />
          </Link>
          <button
            className="admin-menu-toggle"
            aria-label={
              mobileMenu ? "Cerrar menú" : "Abrir menú de administración"
            }
            aria-expanded={mobileMenu}
            aria-controls="admin-navigation"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <div className="admin-workspace">
          <span className="workspace-icon">J</span>
          <div>
            <strong>El estudio</strong>
            <small>Administración</small>
          </div>
        </div>
        <nav id="admin-navigation" aria-label="Administración">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? "active" : ""}
              aria-current={view === item.id ? "page" : undefined}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              {item.id === "agenda" && <small>{dateBookings.length}</small>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-note">
          <span>JAGUAR SOCIETY</span>
          <p>El cuidado también está en los detalles.</p>
        </div>
        <div className="admin-sidebar-footer">
          <Link href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={16} />
            Ver página pública
          </Link>
          {logoutAction ? (
            <form action={logoutAction}>
              <button>
                <LogOut size={16} />
                Cerrar sesión
              </button>
            </form>
          ) : (
            <Link href="/admin/login">
              <LogOut size={16} />
              Ir al acceso
            </Link>
          )}
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <span>
            Panel del estudio{" "}
            <span>/ {navigation.find((item) => item.id === view)?.label}</span>
          </span>
          <div>
            <span className="admin-mode">
              {preview ? "Vista de ejemplo" : "Administración"}
            </span>
            <span className="dash-avatar">JS</span>
          </div>
        </header>
        <main className="admin-content" id="admin-main">
          {preview && (
            <div className="admin-preview-banner">
              <div>
                <CircleHelp size={18} />
                <p>
                  <strong>Datos de ejemplo.</strong> Puedes probar el panel; los
                  cambios solo duran en esta vista.
                </p>
              </div>
              <button
                onClick={() => {
                  setPreviewData(initialData);
                  setPreviewDate(initialDate);
                  setNotice(null);
                }}
              >
                <RotateCcw size={14} />
                Restablecer
              </button>
            </div>
          )}
          <div className="admin-page-heading">
            <div>
              <p className="dash-kicker">JAGUAR SOCIETY STUDIO</p>
              <h1>{titles[view]}</h1>
              <p>
                {view === "overview" || view === "agenda"
                  ? formatAdminDate(date, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : view === "customers"
                    ? "Su próxima visita empieza por conocerlos mejor."
                    : "Visitas que se convierten en recompensas."}
              </p>
            </div>
            {(view === "overview" || view === "agenda") && (
              <div className="admin-date-control">
                <button
                  aria-label="Día anterior"
                  onClick={() => changeDate(shiftAdminDate(date, -1))}
                >
                  <ChevronLeft size={18} />
                </button>
                <label>
                  <CalendarDays size={17} />
                  <span className="sr-only">Fecha de la agenda</span>
                  <input
                    key={date}
                    type="date"
                    aria-label="Fecha de la agenda"
                    defaultValue={date}
                    onChange={(event) => {
                      if (event.target.value) changeDate(event.target.value);
                    }}
                  />
                </label>
                <button
                  aria-label="Día siguiente"
                  onClick={() => changeDate(shiftAdminDate(date, 1))}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
          {(view === "overview" || view === "agenda") && (
            <>
              <div className="dashboard-metrics">
                {[
                  {
                    label: "Reservas",
                    value: dateBookings.length,
                    detail: "En la fecha seleccionada",
                    icon: CalendarDays,
                  },
                  {
                    label: "Por atender",
                    value: dateBookings.filter((b) => b.status === "PENDING")
                      .length,
                    detail: "Visitas pendientes",
                    icon: Clock,
                  },
                  {
                    label: "Completadas",
                    value: completed,
                    detail: "Visitas registradas",
                    icon: Check,
                  },
                  {
                    label: "Valor agendado",
                    value: money(
                      dateBookings.reduce(
                        (total, item) => total + item.service.price,
                        0,
                      ),
                    ),
                    detail: "Servicios reservados",
                    icon: ArrowUpRight,
                  },
                ].map((metric) => (
                  <section className="metric-card" key={metric.label}>
                    <div>
                      <span>{metric.label}</span>
                      <metric.icon size={18} />
                    </div>
                    <strong>{metric.value}</strong>
                    <small>{metric.detail}</small>
                  </section>
                ))}
              </div>
              <div className="dashboard-columns">
                <section className="dash-card agenda-card">
                  <div className="dash-card-heading">
                    <div>
                      <h2>Agenda del día</h2>
                      <p>
                        {filteredBookings.length} de {dateBookings.length}{" "}
                        reservas
                      </p>
                    </div>
                    {view === "overview" ? (
                      <button
                        className="dash-link"
                        onClick={() => navigate("agenda")}
                      >
                        Ver agenda <ArrowUpRight size={15} />
                      </button>
                    ) : (
                      <button
                        className="dash-link"
                        onClick={() => changeDate(today)}
                      >
                        Hoy
                      </button>
                    )}
                  </div>
                  {view === "agenda" && (
                    <div className="agenda-week" aria-label="Días de la semana">
                      {week.map((day) => (
                        <button
                          key={day}
                          className={day === date ? "selected" : ""}
                          aria-pressed={day === date}
                          onClick={() => changeDate(day)}
                        >
                          <span>
                            {formatAdminDate(day, { weekday: "short" })}
                          </span>
                          <strong>
                            {formatAdminDate(day, { day: "numeric" })}
                          </strong>
                          <small>{day === today ? "Hoy" : "\u00a0"}</small>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="dash-filters">
                    <label className="dash-search">
                      <Search size={17} />
                      <input
                        type="search"
                        aria-label="Buscar en la agenda"
                        placeholder="Buscar cliente o servicio"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                      />
                    </label>
                    <select
                      aria-label="Filtrar por estado"
                      value={status}
                      onChange={(event) => setStatus(event.target.value)}
                    >
                      <option value="all">Todos los estados</option>
                      <option value="PENDING">Pendientes</option>
                      <option value="COMPLETED">Completadas</option>
                      <option value="NO_SHOW">No asistió</option>
                      <option value="CANCELLED">Canceladas</option>
                    </select>
                    {view === "agenda" && (
                      <select
                        aria-label="Filtrar por profesional"
                        value={professional}
                        onChange={(event) =>
                          setProfessional(event.target.value)
                        }
                      >
                        <option value="all">Todo el equipo</option>
                        {data.professionals.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  {agendaTable}
                </section>
                {view === "overview" && (
                  <aside className="dashboard-insights">
                    <section className="dash-card society-insight">
                      <div className="dash-card-heading">
                        <h2>Society</h2>
                        <Gift size={20} />
                      </div>
                      <strong className="insight-number">
                        {readyCustomers.length}
                      </strong>
                      <p>
                        {readyCustomers.length === 1
                          ? "cliente puede"
                          : "clientes pueden"}{" "}
                        canjear su recompensa.
                      </p>
                      <div className="insight-customers">
                        {readyCustomers.slice(0, 3).map((customer) => (
                          <button
                            key={customer.id}
                            onClick={() => {
                              navigate("loyalty");
                              setSelectedId(customer.id);
                            }}
                          >
                            <span className="dash-avatar">
                              {adminInitials(customer.name)}
                            </span>
                            <span>
                              {customer.name}
                              <small>{customer.points} puntos</small>
                            </span>
                            <ChevronRight size={15} />
                          </button>
                        ))}
                        {!readyCustomers.length && (
                          <p className="dash-muted">
                            Aquí aparecerán los clientes que alcancen{" "}
                            {loyalty.rewardThreshold} puntos.
                          </p>
                        )}
                      </div>
                      <button
                        className="dash-button full"
                        onClick={() => navigate("loyalty")}
                      >
                        Gestionar fidelidad
                      </button>
                    </section>
                    <section className="dash-card day-reminder">
                      <p className="dash-kicker">CADA VISITA CUENTA</p>
                      <h3>
                        Un servicio terminado.
                        <br />
                        Un cliente más cerca.
                      </h3>
                      <p>
                        Al registrar una visita se suman{" "}
                        {loyalty.pointsPerVisit} puntos al cliente. Una reserva
                        pendiente todavía no suma.
                      </p>
                      <span>
                        {loyalty.rewardThreshold} puntos ={" "}
                        {loyalty.rewardLabel.toLowerCase()}
                      </span>
                    </section>
                  </aside>
                )}
              </div>
            </>
          )}
          {(view === "customers" || view === "loyalty") && (
            <>
              {view === "loyalty" && (
                <div className="loyalty-rule">
                  <Gift size={25} />
                  <div>
                    <strong>
                      {loyalty.pointsPerVisit} puntos por visita completada
                    </strong>
                    <p>
                      {loyalty.rewardThreshold} puntos para canjear{" "}
                      {loyalty.rewardLabel.toLowerCase()}.
                    </p>
                  </div>
                  <span>
                    {readyCustomers.length}{" "}
                    {readyCustomers.length === 1
                      ? "cliente con recompensa"
                      : "clientes con recompensa"}
                  </span>
                </div>
              )}
              <div className="customer-layout">
                <section className="dash-card">
                  <div className="dash-card-heading">
                    <div>
                      <h2>
                        {view === "loyalty"
                          ? "Saldos de puntos"
                          : "Clientes del estudio"}
                      </h2>
                      <p>{data.customers.length} clientes registrados</p>
                    </div>
                    <Users size={19} />
                  </div>
                  <div className="dash-filters">
                    <label className="dash-search">
                      <Search size={17} />
                      <input
                        type="search"
                        aria-label="Buscar clientes"
                        placeholder="Nombre, correo o teléfono"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                      />
                    </label>
                    {view === "loyalty" && (
                      <button
                        className={`dash-filter-chip ${eligibleOnly ? "active" : ""}`}
                        aria-pressed={eligibleOnly}
                        onClick={() => setEligibleOnly(!eligibleOnly)}
                      >
                        Con recompensa ({readyCustomers.length})
                      </button>
                    )}
                  </div>
                  <div className="customer-list">
                    {filteredCustomers.map((customer) => (
                      <button
                        key={customer.id}
                        className={
                          selected?.id === customer.id ? "selected" : ""
                        }
                        aria-controls="customer-profile"
                        aria-pressed={selected?.id === customer.id}
                        onClick={() => setSelectedId(customer.id)}
                      >
                        <span className="dash-avatar">
                          {adminInitials(customer.name)}
                        </span>
                        <span className="customer-list-name">
                          <strong>{customer.name}</strong>
                          <small>{customer.email}</small>
                        </span>
                        <span className="customer-points">
                          <strong>{customer.points}</strong>
                          <small>puntos</small>
                        </span>
                        <ChevronRight size={15} />
                      </button>
                    ))}
                    {!filteredCustomers.length && (
                      <div className="dash-empty">
                        <Users size={28} />
                        <h3>
                          {data.customers.length
                            ? "Sin coincidencias."
                            : "Aún no hay clientes."}
                        </h3>
                        <p>
                          {data.customers.length
                            ? "Prueba otra búsqueda o cambia el filtro."
                            : "Los clientes aparecerán al registrar reservas."}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
                {selected && (
                  <CustomerProfile
                    key={selected.id}
                    customer={selected}
                    loyalty={loyalty}
                    preview={preview}
                    busy={busy}
                    run={run}
                  />
                )}
              </div>
            </>
          )}
          <footer className="admin-content-footer">
            <span>Jaguar Society Studio</span>
            <span>Gestión de reservas y fidelidad.</span>
          </footer>
        </main>
      </div>
      {notice && (
        <div
          className={`admin-toast ${notice.ok ? "success" : "error"}`}
          role={notice.ok ? "status" : "alert"}
        >
          {notice.ok ? <Check size={18} /> : <CircleHelp size={18} />}
          <p>
            {notice.message}
            {preview && <small>Simulación · no afecta datos reales.</small>}
          </p>
          <button aria-label="Cerrar aviso" onClick={() => setNotice(null)}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
