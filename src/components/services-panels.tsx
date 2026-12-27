"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Clock, Plus } from "lucide-react";
import { services as initialServices } from "@/lib/catalog";
import styles from "./services-panels.module.css";

export function ServicesPanels({
  onBook,
}: {
  onBook: (serviceId: string) => void;
}) {
  const [services, setServices] = useState(initialServices);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function update() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/catalog", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (controller.signal.aborted) return;
        setServices(data.services);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void update();
    const timer = setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const [active, setActive] = useState<number | null>(null);
  const intent = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(intent.current), []);
  function select(index: number) {
    clearTimeout(intent.current);
    setActive((current) => (current === index ? null : index));
  }

  return (
    <section
      id="servicios"
      className={`page-padding ${styles.section}`}
      aria-labelledby="services-title"
    >
      <header className={styles.heading}>
        <p className="eyebrow">ELIGE TU RITUAL</p>
        <h2 id="services-title">
          UN CORTE. <span>TU FIRMA.</span>
        </h2>
        <p>
          Encuentra el cuidado que va contigo. Nosotros nos encargamos de los
          detalles.
        </p>
      </header>
      {failed ? (
        <p role="status">
          No se pudo actualizar el catálogo. Volveremos a intentarlo en un
          minuto.
        </p>
      ) : !services.length ? (
        <p role="status">No hay servicios disponibles en línea.</p>
      ) : null}
      <div
        className={styles.panels}
        data-active={active}
        aria-label="Servicios de Jaguar"
      >
        {services.map((service, index) => (
          <article
            key={service.id}
            className={styles.panel}
            data-active={active === index}
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse") return;
              // Hover must never collapse a panel containing a keyboard user's focus.
              const focused = document.activeElement;
              if (
                focused?.matches(":focus-visible") &&
                focused.closest(`.${styles.panels}`)
              )
                return;
              clearTimeout(intent.current);
              intent.current = setTimeout(() => setActive(index), 180);
            }}
            onPointerLeave={(event) => {
              clearTimeout(intent.current);
              if (event.pointerType !== "mouse") return;
              const focused = document.activeElement;
              if (
                focused?.matches(":focus-visible") &&
                event.currentTarget.contains(focused)
              )
                return;
              setActive((current) => (current === index ? null : current));
            }}
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(event.relatedTarget) &&
                !event.currentTarget.matches(":hover")
              ) {
                setActive((current) => (current === index ? null : current));
              }
            }}
          >
            <div className={styles.photograph} aria-hidden="true">
              <Image
                src={service.image}
                alt=""
                fill
                sizes={
                  index < 3
                    ? "(max-width:900px) 100vw, 33vw"
                    : "(max-width:900px) 100vw, 50vw"
                }
              />
            </div>
            <span className={styles.number} aria-hidden="true">
              0{index + 1}
              <small> / {String(services.length).padStart(2, "0")}</small>
            </span>
            <div className={styles.content}>
              <h3>
                <button
                  type="button"
                  aria-expanded={active === index}
                  aria-controls={`service-details-${service.id}`}
                  onClick={() => select(index)}
                >
                  {service.name}
                  {active === index ? (
                    <ArrowUpRight size={22} aria-hidden="true" />
                  ) : (
                    <Plus size={22} aria-hidden="true" />
                  )}
                </button>
              </h3>
              <p className={styles.description}>{service.description}</p>
              <div
                className={styles.expansion}
                data-active={active === index}
                inert={active !== index}
                aria-hidden={active !== index}
              >
                <div>
                  <div
                    id={`service-details-${service.id}`}
                    className={styles.details}
                  >
                    <ul>
                      {service.benefits.map((benefit, i) => (
                        <li key={i}>
                          <Check size={14} aria-hidden="true" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                    <div className={styles.action}>
                      <span>
                        <Clock size={14} aria-hidden="true" />
                        {service.duration} min
                      </span>
                      <button
                        type="button"
                        aria-label={`Elegir profesional para ${service.name}`}
                        disabled={failed}
                        onClick={() => onBook(service.id)}
                      >
                        Elegir profesional{" "}
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
