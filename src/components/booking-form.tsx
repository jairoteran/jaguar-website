"use client";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  LoaderCircle,
  CalendarDays,
  User,
  Scissors,
  Clock,
} from "lucide-react";
import { Button } from "./ui/button";
import { BookingCalendar } from "./booking-calendar";
import { schedule } from "@/lib/schedule";
type Service = { id: string; name: string; duration: number; price: number };
type Professional = { id: string; name: string; specialty: string };
export function BookingForm({ initialService }: { initialService: string }) {
  const [step, setStep] = useState(initialService ? 1 : 0);
  const [services, setServices] = useState<Service[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [service, setService] = useState(initialService);
  const [professional, setProfessional] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [slotLoading, setSlotLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" });
  const [result, setResult] = useState<{
    id: string;
    emailSent: boolean;
  } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    fetch("/api/catalog")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setServices(d.services);
        setProfessionals(d.professionals);
        setDemo(d.demo);
        if (
          initialService &&
          !d.services.some((item: Service) => item.id === initialService)
        ) {
          setService("");
          setStep(0);
        }
      })
      .catch(() =>
        setError(
          "No pudimos cargar los servicios. Recarga la página para intentarlo de nuevo.",
        ),
      )
      .finally(() => setLoading(false));
  }, [initialService]);

  useEffect(() => {
    if (!date || !professional || !service) return;
    const controller = new AbortController();
    fetch(
      `/api/availability?date=${date}&professional=${professional}&service=${service}`,
      { signal: controller.signal },
    )
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        if (!controller.signal.aborted) setSlots(d.slots);
      })
      .catch((e) => {
        if (e.name !== "AbortError") {
          setSlots([]);
          setError(
            "No se pudo consultar la disponibilidad. Cambia la fecha para reintentar.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSlotLoading(false);
      });
    return () => controller.abort();
  }, [date, professional, service]);
  function go(next: number) {
    setStep(next);
    setError("");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      const dialog = heading.current?.closest("dialog");
      if (dialog) {
        dialog.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      const panel = heading.current?.closest(".booking-panel");
      if (panel && panel.getBoundingClientRect().top < 88) {
        panel.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
      }
    });
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (demo) return;
    setSaving(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service,
          professionalId: professional,
          date,
          time,
          name: fields.get("name"),
          phone: fields.get("phone"),
          email: fields.get("email"),
          website: fields.get("website"),
        }),
      });
      const d = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          setTime("");
          setSlots((s) => s.filter((t) => t !== time));
          setStep(2);
        }
        throw new Error(d.error);
      }
      setResult(d);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo completar la reserva.",
      );
    } finally {
      setSaving(false);
    }
  }
  const chosen = services.find((s) => s.id === service);
  const names = ["Servicio", "Profesional", "Fecha y hora", "Tus datos"];
  const minDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return (
    <div className="booking-panel">
      {result ? (
        <div className="booking-success" role="status">
          <span className="success-icon">
            <Check size={32} />
          </span>
          <p className="eyebrow">TE ESPERAMOS EN JAGUAR</p>
          <h3>Tu ritual está reservado.</h3>
          <p>
            {chosen?.name}
            <br />
            {date} · {time}
          </p>
          <p>
            {result.emailSent
              ? "Enviamos los detalles a tu correo."
              : "Tu reserva está guardada. El correo de confirmación no pudo enviarse; conserva estos datos."}
          </p>
          <small>Referencia: {result.id}</small>
        </div>
      ) : (
        <>
          <ol className="stepper" aria-label="Progreso de la reserva">
            {names.map((n, i) => (
              <li
                key={n}
                className={i === step ? "current" : i < step ? "done" : ""}
                aria-current={i === step ? "step" : undefined}
              >
                <span>{i < step ? <Check size={14} /> : i + 1}</span>
                <small>{n}</small>
              </li>
            ))}
          </ol>
          {demo && (
            <p className="demo-notice">
              Vista previa · la agenda aún no está habilitada. Los datos y
              horarios son de muestra.
            </p>
          )}
          {step > 0 && step < 3 && chosen && (
            <div className="selected-service-summary">
              <div>
                <small>Servicio elegido</small>
                <strong>{chosen.name}</strong>
                <span>{chosen.duration} min</span>
              </div>
              <button type="button" onClick={() => go(0)}>
                Cambiar servicio
              </button>
            </div>
          )}
          <div key={step} className="booking-step">
            <div className="step-heading">
              <span>PASO {step + 1} DE 4</span>
              {step === 0 ? (
                <Scissors size={19} />
              ) : step === 1 ? (
                <User size={19} />
              ) : step === 2 ? (
                <CalendarDays size={19} />
              ) : (
                <Check size={19} />
              )}
            </div>
            <h3 ref={heading} tabIndex={-1}>
              {
                [
                  "¿Qué ritual va contigo?",
                  "Elige a tu profesional.",
                  "Encuentra tu momento.",
                  "Revisa tu cita.",
                ][step]
              }
            </h3>
            {loading ? (
              <div className="loading" role="status">
                <LoaderCircle className="spinner" /> Preparando tu experiencia…
              </div>
            ) : (
              <>
                {step === 0 && (
                  <div className="option-list">
                    {services.map((s) => (
                      <button
                        key={s.id}
                        className={`option ${service === s.id ? "selected" : ""}`}
                        aria-pressed={service === s.id}
                        onClick={() => {
                          setService(s.id);
                          setTime("");
                          if (date && professional && s.id !== service)
                            setSlotLoading(true);
                        }}
                      >
                        <span>
                          <strong>{s.name}</strong>
                          <small>
                            <Clock size={12} />
                            {s.duration} min
                          </small>
                        </span>
                        <span>
                          <i>{service === s.id ? <Check size={14} /> : null}</i>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {step === 1 && (
                  <div className="option-list">
                    {professionals.map((p, i) => (
                      <button
                        key={p.id}
                        className={`option ${professional === p.id ? "selected" : ""}`}
                        aria-pressed={professional === p.id}
                        onClick={() => {
                          setProfessional(p.id);
                          setTime("");
                          if (date && service && p.id !== professional)
                            setSlotLoading(true);
                        }}
                      >
                        <span className="professional-avatar">J{i + 1}</span>
                        <span>
                          <strong>{p.name}</strong>
                          <small>{p.specialty}</small>
                        </span>
                        <i>
                          {professional === p.id ? <Check size={14} /> : null}
                        </i>
                      </button>
                    ))}
                  </div>
                )}
                {step === 2 && (
                  <div className="date-time">
                    <div className="calendar-and-slots">
                      <BookingCalendar
                        minDate={minDate}
                        value={date}
                        openDays={schedule.days}
                        onSelect={(selectedDate) => {
                          if (selectedDate === date) return;
                          setDate(selectedDate);
                          setTime("");
                          setSlotLoading(true);
                          setSlots([]);
                          setError("");
                        }}
                      />
                      <div className="available-times" aria-busy={slotLoading}>
                        <p className="field-label">Horarios disponibles</p>
                        {slotLoading ? (
                          <p className="loading" role="status">
                            <LoaderCircle className="spinner" />
                            Consultando horarios…
                          </p>
                        ) : !date ? (
                          <p className="muted">
                            Elige una fecha para ver las horas disponibles.
                          </p>
                        ) : slots.length ? (
                          <div className="time-grid">
                            {slots.map((t) => (
                              <button
                                key={t}
                                className={time === t ? "selected" : ""}
                                aria-pressed={time === t}
                                onClick={() => setTime(t)}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="muted">
                            No hay horarios disponibles para esta fecha. Prueba
                            otro día.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <form onSubmit={submit} className="customer-form">
                    <div className="booking-summary">
                      <div>
                        <strong>{chosen?.name}</strong>
                        <span>
                          {
                            professionals.find((p) => p.id === professional)
                              ?.name
                          }
                        </span>
                      </div>
                      <div className="summary-appointment">
                        <strong>
                          {date &&
                            new Intl.DateTimeFormat("es-EC", {
                              day: "numeric",
                              month: "short",
                              timeZone: "UTC",
                            }).format(new Date(`${date}T12:00:00Z`))}{" "}
                          · {time}
                        </strong>
                        <span>{chosen?.duration} min</span>
                      </div>
                      <div className="summary-service-total">
                        <span>Total del servicio</span>
                        <strong>${chosen?.price}</strong>
                      </div>
                    </div>
                    <div className="form-trap" aria-hidden="true">
                      <label>
                        Deja este campo vacío
                        <input
                          name="website"
                          autoComplete="off"
                          tabIndex={-1}
                        />
                      </label>
                    </div>
                    <div className="customer-fields">
                      <label>
                        Nombre completo
                        <input
                          name="name"
                          autoComplete="name"
                          placeholder="Tu nombre"
                          minLength={2}
                          maxLength={100}
                          required
                          value={customer.name}
                          onChange={(e) =>
                            setCustomer({ ...customer, name: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Teléfono
                        <input
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="Tu número de contacto"
                          pattern="[+0-9 ()\-]{7,20}"
                          required
                          value={customer.phone}
                          onChange={(e) =>
                            setCustomer({ ...customer, phone: e.target.value })
                          }
                        />
                      </label>
                      <label className="customer-email">
                        Correo electrónico
                        <input
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="nombre@correo.com"
                          maxLength={200}
                          required
                          value={customer.email}
                          onChange={(e) =>
                            setCustomer({ ...customer, email: e.target.value })
                          }
                        />
                      </label>
                    </div>
                    <p className="sample-note">
                      {demo
                        ? "Vista de demostración: no introduzcas datos reales. No se enviará ninguna reserva. "
                        : "Usaremos tu nombre, teléfono y correo para gestionar la cita y su confirmación. "}
                      <a href="/privacidad" target="_blank" rel="noreferrer">
                        Consulta la información de privacidad
                      </a>
                      {" · "}
                      <a href="/condiciones" target="_blank" rel="noreferrer">
                        Condiciones de reserva
                      </a>
                      .
                    </p>
                    <Button type="submit" disabled={saving || demo}>
                      {saving ? (
                        <>
                          <LoaderCircle className="spinner" size={16} />
                          Guardando reserva…
                        </>
                      ) : demo ? (
                        "Agenda pendiente de habilitar"
                      ) : (
                        "Confirmar mi reserva"
                      )}
                    </Button>
                  </form>
                )}
              </>
            )}
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="booking-navigation">
            {step > 0 ? (
              <button
                onClick={() => go(step - 1)}
                disabled={saving}
                className="previous"
              >
                Volver
              </button>
            ) : (
              <span className="booking-footnote">TU MOMENTO, A TU MEDIDA.</span>
            )}
            {step < 3 && (
              <Button
                disabled={
                  loading ||
                  !(step === 0
                    ? service
                    : step === 1
                      ? professional
                      : date && time && !slotLoading)
                }
                onClick={() => go(step + 1)}
              >
                Continuar
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
