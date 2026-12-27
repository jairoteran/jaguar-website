"use client";
import { shiftDate } from "@/lib/calendar";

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
import { schedule, today, futureSlot } from "@/lib/schedule";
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
  const [portal, setPortal] = useState(false);
  const [test, setTest] = useState(false);
  const [maxDays, setMaxDays] = useState<number>();
  const attempt = useRef<{ payload: string; key: string } | null>(null);
  const [demo, setDemo] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" });
  const [result, setResult] = useState<{
    id: string;
    emailSent?: boolean;
    test?: boolean;
    portal?: boolean;
  } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    fetch("/api/catalog")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setServices(d.services);
        if (!d.services.length)
          setError("No hay servicios disponibles en línea.");
        setProfessionals(d.professionals);
        setDemo(d.demo);
        setPortal(!!d.portal);
        setTest(!!d.test);
        setMaxDays(d.maxDays);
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
        if (!controller.signal.aborted)
          setSlots(d.slots.filter((t: string) => futureSlot(date, t)));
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

  useEffect(() => {
    if (step !== 2 && step !== 3) return;
    const update = () => {
      setSlots((current) => current.filter((slot) => futureSlot(date, slot)));
      if (time && !futureSlot(date, time) && !saving && !result) {
        setTime("");
        setStep(2);
        setError("Esa hora ya pasó. Elige otro turno.");
      }
    };
    const timer = setInterval(update, 15000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [date, time, step, saving, result]);
  async function review() {
    if (!futureSlot(date, time)) {
      setTime("");
      setError("Elige un horario posterior.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/catalog", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json();
      const next: Service | undefined = data.services.find(
        (item: Service) => item.id === service,
      );
      setServices(data.services);
      setDemo(data.demo);
      setProfessionals(data.professionals);
      setMaxDays(data.maxDays);
      setPortal(!!data.portal);
      setTest(!!data.test);
      if (
        !!data.portal !== portal ||
        !!data.test !== test ||
        !data.professionals.some((p: Professional) => p.id === professional) ||
        !next ||
        next.duration !== chosen?.duration
      ) {
        setTime("");
        setDate("");
        setService("");
        setProfessional("");
        setStep(0);
        setError(
          "El servicio cambió. Vuelve a elegir el servicio y el horario.",
        );
        return;
      }
      go(3);
    } catch {
      setError("No pudimos confirmar el precio. Intenta continuar de nuevo.");
    } finally {
      setLoading(false);
    }
  }
  function go(next: number) {
    if (next === 2 && (!date || date < today())) {
      const day = today();
      const sunday = new Date(day + "T12:00:00Z").getUTCDay() === 0;
      setDate(!portal && sunday ? shiftDate(day, 1) : day);
      setTime("");
      setSlots([]);
      setSlotLoading(true);
    }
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
    if (demo || saving) return;
    setSaving(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const payload = JSON.stringify({
        ...(portal
          ? {
              acceptData: fields.get("acceptData") === "on",
              test,
              price: chosen?.price,
              duration: chosen?.duration,
            }
          : {}),
        serviceId: service,
        professionalId: professional,
        date,
        time,
        name: fields.get("name"),
        phone: fields.get("phone"),
        email: portal ? undefined : fields.get("email"),
        website: fields.get("website"),
      });
      if (attempt.current?.payload !== payload)
        attempt.current = { payload, key: crypto.randomUUID() };
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": attempt.current.key,
        },
        body: payload,
      });
      const d = await response.json();
      if (!response.ok) {
        if (d.reset) {
          setStep(0);
          setProfessional("");
          setDate("");
          setTime("");
          setService("");
          setLoading(true);
          try {
            const r = await fetch("/api/catalog");
            if (!r.ok) throw new Error();
            const c = await r.json();
            setServices(c.services);
            setProfessionals(c.professionals);
            setPortal(!!c.portal);
            setTest(!!c.test);
            setMaxDays(c.maxDays);
            setDemo(c.demo);
          } catch {
            setServices([]);
            throw new Error(
              "Recarga la página para volver a consultar el catálogo.",
            );
          } finally {
            setLoading(false);
          }
        } else if (response.status === 409) {
          setTime("");
          setSlots([]);
          setDate("");
          attempt.current = null;
          setStep(2);
        }
        throw new Error(d.error);
      }
      setResult(d);
      requestAnimationFrame(() =>
        heading.current
          ?.closest("dialog")
          ?.scrollTo({ top: 0, behavior: "instant" }),
      );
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
  const minDate = today();
  return (
    <div className="booking-panel" data-step={step}>
      {result ? (
        <div className="booking-success" role="status">
          <span className="success-icon">
            <Check size={32} />
          </span>
          <p className="eyebrow">
            {result.test ? "MODO DE PRUEBA" : "TE ESPERAMOS EN JAGUAR"}
          </p>
          <h3 ref={heading}>
            {result.test ? "Prueba validada" : "Reserva confirmada"}
          </h3>
          {result.test && <p>La prueba terminó sin guardar una cita.</p>}
          <dl className="booking-receipt">
            <div>
              <dt>Servicio</dt>
              <dd>{chosen?.name}</dd>
            </div>
            <div>
              <dt>Profesional</dt>
              <dd>{professionals.find((p) => p.id === professional)?.name}</dd>
            </div>
            <div>
              <dt>Fecha y hora</dt>
              <dd>
                {new Intl.DateTimeFormat("es-EC", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
                }).format(new Date(date + "T12:00:00Z"))}{" "}
                · {time}
              </dd>
            </div>
            {!result.test && (
              <div>
                <dt>Referencia</dt>
                <dd>{result.id}</dd>
              </div>
            )}
          </dl>
          {!result.portal && (
            <p>
              {result.emailSent
                ? "Enviamos los detalles a tu correo."
                : "Conserva la referencia. No pudimos enviar el correo de confirmación."}
            </p>
          )}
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
          {test && (
            <p className="demo-notice">
              Prueba sin reserva · Usa datos ficticios.
            </p>
          )}
          {demo && (
            <p className="demo-notice">
              Vista previa · los profesionales y horarios son de muestra. No se
              guardarán citas.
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
                          if (s.id !== service) {
                            setProfessional("");
                            setDate("");
                            setSlots([]);
                            setSlotLoading(false);
                          }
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
                    {!professionals.length && (
                      <p>No hay profesionales disponibles en línea.</p>
                    )}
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
                        <span className="professional-avatar">
                          {portal
                            ? p.name
                                .split(" ")
                                .slice(0, 2)
                                .map((n) => n[0])
                                .join("")
                            : "J" + (i + 1)}
                        </span>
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
                        maxDate={
                          maxDays === undefined
                            ? undefined
                            : shiftDate(minDate, maxDays)
                        }
                        openDays={
                          portal ? [0, 1, 2, 3, 4, 5, 6] : schedule.days
                        }
                        onSelect={(selectedDate) => {
                          if (
                            !selectedDate ||
                            (selectedDate === date && !error)
                          )
                            return;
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
                                onClick={() => {
                                  if (futureSlot(date, t)) setTime(t);
                                  else
                                    setSlots((current) =>
                                      current.filter((slot) => slot !== t),
                                    );
                                }}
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
                  <form
                    id="jaguar-appointment"
                    onSubmit={submit}
                    className="customer-form"
                  >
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
                        <span>Total con IVA</span>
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
                          pattern={String.raw`[+0-9 \(\)\-]{7,20}`}
                          required
                          value={customer.phone}
                          onChange={(e) =>
                            setCustomer({ ...customer, phone: e.target.value })
                          }
                        />
                      </label>
                      {!portal && (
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
                              setCustomer({
                                ...customer,
                                email: e.target.value,
                              })
                            }
                          />
                        </label>
                      )}
                    </div>
                    {portal && (
                      <label className="booking-consent">
                        <input type="checkbox" name="acceptData" required />
                        Acepto que Jaguar envíe mi nombre, teléfono y datos de
                        la cita a Medicloud para gestionar esta reserva.
                      </label>
                    )}
                    <p className="sample-note">
                      {portal
                        ? ""
                        : demo
                          ? "Vista de demostración: no introduzcas datos reales. No se enviará ninguna reserva. "
                          : "Usaremos tu nombre, teléfono y correo para gestionar la cita y su confirmación. "}
                      <a href="/privacidad" target="_blank" rel="noreferrer">
                        Privacidad
                      </a>
                      {" · "}
                      <a href="/condiciones" target="_blank" rel="noreferrer">
                        Condiciones de reserva
                      </a>
                      .
                    </p>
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
                disabled={saving || loading}
                className="previous"
              >
                Volver
              </button>
            ) : (
              <span className="booking-footnote">TU MOMENTO, A TU MEDIDA.</span>
            )}
            {step === 3 && !loading && (
              <Button
                type="submit"
                form="jaguar-appointment"
                disabled={saving || demo}
              >
                {saving ? (
                  <>
                    <LoaderCircle className="spinner" size={16} />
                    {test ? "Validando prueba…" : "Guardando reserva…"}
                  </>
                ) : test ? (
                  "Validar prueba"
                ) : demo ? (
                  "Agenda pendiente de habilitar"
                ) : (
                  "Confirmar mi reserva"
                )}
              </Button>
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
                onClick={() => (step === 2 ? void review() : go(step + 1))}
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
