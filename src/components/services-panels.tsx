"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Clock, Plus } from "lucide-react";
import { services } from "@/lib/catalog";
import styles from "./services-panels.module.css";

const photographs = [
  "/images/jaguar-editorial.webp",
  "/images/hero.jpg",
  "/images/cut.jpg",
];
const benefits = [
  ["Asesoramiento personalizado", "Bebida de cortesía"],
  ["Diseño y perfilado de barba y cejas", "Asesoría y bebida VIP"],
  [
    "Diseño de barba y cejas",
    "Limpieza facial",
    "Asesoría personalizada y bebida premium",
  ],
];

export function ServicesPanels({
  onBook,
}: {
  onBook: (serviceId: string) => void;
}) {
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
                src={photographs[index]}
                alt=""
                fill
                sizes="(max-width:900px) 100vw, 33vw"
              />
            </div>
            <span className={styles.number} aria-hidden="true">
              0{index + 1}
              <small> / 03</small>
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
                      {benefits[index].map((benefit) => (
                        <li key={benefit}>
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
