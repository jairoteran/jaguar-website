"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { useAnimatedDialog } from "./use-animated-dialog";
import {
  Check,
  MessageCircle,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
} from "lucide-react";
import { business } from "@/lib/catalog";
import { JaguarMark } from "./jaguar-mark";
import {
  memberships,
  membershipPrice,
  membershipSharedBenefits,
} from "@/lib/memberships";

type Membership = (typeof memberships)[number];

const comparisonRows: { label: string; value: (plan: Membership) => string }[] =
  [
    { label: "Cortes", value: (plan) => plan.allowance },
    {
      label: "Días de uso",
      value: (plan) =>
        /ilimitados/i.test(plan.allowance)
          ? plan.availability
          : "Consultar días",
    },
    {
      label: "Descuentos",
      value: (plan) =>
        [...plan.highlights, ...plan.benefits]
          .filter((benefit) =>
            /descuento en (productos|ropa|merchandising)/.test(benefit),
          )
          .map((benefit) => benefit.replace("de descuento en ", ""))
          .join(" · "),
    },
    {
      label: "Reservas",
      value: (plan) =>
        plan.highlights.find((benefit) =>
          /reservas|prioritaria/.test(benefit),
        ) ?? "Reserva prioritaria",
    },
    {
      label: "Beneficio destacado",
      value: (plan) =>
        [
          plan.highlights.find((benefit) => /premium|imagen/.test(benefit)),
          plan.benefits.find((benefit) => /facial/i.test(benefit)) ??
            plan.benefits.find((benefit) => /eventos/.test(benefit)) ??
            plan.benefits.find((benefit) => /cumpleaños/.test(benefit)),
        ]
          .filter(Boolean)
          .join(" · "),
    },
  ];

export function MembershipsSection() {
  const [comparisonPlan, setComparisonPlan] = useState(0);
  // Keep logical positions across the loop: a recycled card never crosses the
  // foreground when moving from Society back to Essential 1.
  const [position, setPosition] = useState(0);
  const lastAdvance = useRef(-Infinity);
  const pointerEntry = useRef<{ x: number; y: number } | null>(null);
  // Keep each move intact: scroll momentum and auto-play share the same clock.
  const advance = useCallback((distance: number, manual = false) => {
    const now = performance.now();
    if (!manual && now - lastAdvance.current < 800) return;
    lastAdvance.current = now;
    setPosition((current) => current + distance);
  }, []);
  const featured =
    ((position % memberships.length) + memberships.length) % memberships.length;
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const suppressSwipeClick = useRef(false);
  const theater = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [interaction, setInteraction] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<(typeof memberships)[number] | null>(
    null,
  );
  const {
    dialog,
    close: closeBenefits,
    onAnimationEnd,
  } = useAnimatedDialog(selected !== null, () => setSelected(null));

  useEffect(() => {
    const element = theater.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setInView(visible);
        if (!visible) {
          setHovered(false);
          pointerEntry.current = null;
        }
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || hovered || focused || selected || dragging) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = (delay: number) => {
      clearTimeout(timer);
      if (document.hidden || motion.matches) return;
      timer = setTimeout(() => {
        advance(1);
        schedule(3600);
      }, delay);
    };
    // Start just before the cards enter the viewport. Vertical scrolling never
    // delays the timer or changes the selected plan directly.
    const resume = () => schedule(interaction ? 2200 : 150);
    resume();
    document.addEventListener("visibilitychange", resume);
    motion.addEventListener("change", resume);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      motion.removeEventListener("change", resume);
    };
  }, [
    inView,
    hovered,
    focused,
    selected,
    dragging,
    interaction,
    advance,
  ]);

  function movePlan(distance: number) {
    setInteraction((current) => current + 1);
    advance(distance, true);
  }

  function choosePlan(index: number) {
    const half = Math.floor(memberships.length / 2);
    const distance =
      ((index - featured + half + memberships.length) % memberships.length) -
      half;
    movePlan(distance);
  }

  function contactHref(plan: (typeof memberships)[number]) {
    const message = `Hola, quisiera información sobre la membresía ${plan.name} de ${membershipPrice(plan.price)} al mes.`;
    return `https://wa.me/${business.phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  }

  return (
    <section
      id="membresias"
      className="membership-section page-padding"
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <header className="membership-heading" data-reveal>
        <div>
          <p className="eyebrow">MEMBRESÍAS JAGUAR</p>
          <h2>
            TU ESTILO.
            <br />
            <span>TODO EL MES.</span>
          </h2>
        </div>
        <p>
          Elige cuántas veces quieres volver y los beneficios que van contigo.
          Cinco membresías para hacer de Jaguar parte de tu rutina.
        </p>
      </header>
      <a className="membership-compare-link" href="#membership-comparison">
        Comparar beneficios <ArrowDown size={15} aria-hidden="true" />
      </a>
      <div
        className="membership-plan-picker"
        role="group"
        aria-label="Elige una membresía"
      >
        {memberships.map((plan, index) => (
          <button
            key={plan.id}
            type="button"
            aria-pressed={featured === index}
            onClick={() => choosePlan(index)}
          >
            {plan.name.replace("Jaguar ", "")}
          </button>
        ))}
      </div>
      <div
        className="membership-theater"
        ref={theater}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Membresías Jaguar"
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          setFocused(true);
          movePlan(event.key === "ArrowRight" ? 1 : -1);
        }}
      >
        <div
          className="membership-grid"
          id="membership-plans"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse")
              pointerEntry.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || hovered) return;
            const entry = pointerEntry.current;
            if (
              !entry ||
              Math.hypot(event.clientX - entry.x, event.clientY - entry.y) > 4
            ) {
              setHovered(true);
              setInteraction((current) => current + 1);
            }
          }}
          onPointerLeave={() => {
            pointerEntry.current = null;
            setHovered(false);
          }}
          onPointerDown={(event) => {
            suppressSwipeClick.current = false;
            if (event.pointerType === "mouse") return;
            setDragging(true);
            setInteraction((current) => current + 1);
            swipeStart.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerCancel={() => {
            swipeStart.current = null;
            setDragging(false);
          }}
          onPointerUp={(event) => {
            const start = swipeStart.current;
            swipeStart.current = null;
            setDragging(false);
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
              suppressSwipeClick.current = true;
              movePlan(dx < 0 ? 1 : -1);
            }
          }}
          onClickCapture={(event) => {
            if (!suppressSwipeClick.current) return;
            event.preventDefault();
            event.stopPropagation();
            suppressSwipeClick.current = false;
          }}
        >
          {Array.from({ length: 7 }, (_, offset) => position + offset - 3).map(
            (logicalPosition) => {
              const index =
                ((logicalPosition % memberships.length) + memberships.length) %
                memberships.length;
              const plan = memberships[index];
              const slot = logicalPosition - position;
              return (
                <Fragment key={logicalPosition}>
                  <article
                    className={`membership-card ${plan.id === "society" ? "membership-card-society" : ""}`}
                    key={logicalPosition}
                    data-featured={slot === 0}
                    data-plan={plan.id}
                    data-edge={Math.abs(slot) > 2}
                    aria-hidden={slot !== 0}
                    inert={slot !== 0}
                    style={
                      {
                        "--plan-slot": slot,
                        "--plan-distance": Math.abs(slot),
                      } as React.CSSProperties
                    }
                    aria-labelledby={`membership-${logicalPosition}-${plan.id}`}
                  >
                    <span className="membership-index" aria-hidden="true">
                      JAGUAR / 0{index + 1}
                    </span>
                    <JaguarMark className="membership-emblem" />
                    <h3 id={`membership-${logicalPosition}-${plan.id}`}>
                      {plan.name}
                    </h3>
                    <div className="membership-allowance">
                      <h4>
                        <strong>
                          {plan.allowance.match(/^\d+/)?.[0] ?? "∞"}
                        </strong>
                        <span>{plan.allowance.replace(/^\d+\s+/, "")}</span>
                      </h4>
                      <p>{plan.availability}</p>
                    </div>
                    <ul className="membership-highlights">
                      {plan.highlights.map((benefit) => (
                        <li key={benefit}>
                          <Check size={16} aria-hidden="true" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="membership-benefits"
                      aria-haspopup="dialog"
                      aria-label={`Ver todos los beneficios de ${plan.name}`}
                      onClick={() => setSelected(plan)}
                    >
                      Ver todos los beneficios{" "}
                      <Plus size={16} aria-hidden="true" />
                    </button>
                    <a
                      className="membership-contact"
                      href={contactHref(plan)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Consultar membresía ${plan.name} por WhatsApp`}
                    >
                      <MessageCircle size={17} aria-hidden="true" />
                      Consultar membresía
                    </a>
                  </article>
                  {Math.abs(slot) === 1 && (
                    <button
                      type="button"
                      className="membership-side-select"
                      aria-label={`Centrar ${plan.name}`}
                      style={{ "--side-slot": slot } as React.CSSProperties}
                      onClick={() => movePlan(slot)}
                    />
                  )}
                </Fragment>
              );
            },
          )}
        </div>
        <div className="membership-carousel-controls">
          <button
            type="button"
            aria-label="Membresía anterior"
            aria-controls="membership-plans"
            onClick={() => movePlan(-1)}
          >
            <ChevronLeft size={22} />
          </button>
          <span
            aria-live={hovered || focused ? "polite" : "off"}
            aria-atomic="true"
          >
            0{featured + 1}{" "}
            <span>/ {String(memberships.length).padStart(2, "0")}</span>
          </span>
          <button
            type="button"
            aria-label="Membresía siguiente"
            aria-controls="membership-plans"
            onClick={() => movePlan(1)}
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>
      <div className="membership-comparison" id="membership-comparison">
        <header>
          <p className="eyebrow">CINCO FORMAS DE SER JAGUAR</p>
          <h3>Compara de un vistazo.</h3>
          <p>De tus visitas al mes a esos detalles que hacen la diferencia.</p>
        </header>
        <p className="membership-comparison-hint">
          Desliza la tabla para ver los cinco planes.
        </p>
        <div
          className="membership-comparison-scroll"
          role="region"
          aria-label="Comparación de las cinco membresías"
          tabIndex={0}
        >
          <table>
            <caption className="sr-only">
              Beneficios de las membresías Jaguar
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="comparison-corner">
                    Encuentra
                    <br />
                    tu ritmo.
                  </span>
                </th>
                {memberships.map((plan, index) => (
                  <th
                    scope="col"
                    key={plan.id}
                    data-current={comparisonPlan === index}
                    onPointerEnter={() => setComparisonPlan(index)}
                  >
                    <button
                      type="button"
                      className="comparison-plan-heading"
                      aria-pressed={comparisonPlan === index}
                      onClick={() => setComparisonPlan(index)}
                      onFocus={() => setComparisonPlan(index)}
                    >
                      <span className="comparison-plan-index">
                        0{index + 1} / JAGUAR
                      </span>
                      <span className="comparison-plan-name">
                        {plan.name.replace("Jaguar ", "")}
                      </span>
                      <strong>
                        {plan.allowance.match(/^\d+/)?.[0] ?? "∞"}
                      </strong>
                      <span className="comparison-plan-allowance">
                        {plan.allowance.replace(/^\d+\s+/, "")}
                      </span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisonRows
                .filter((row) => row.label !== "Cortes")
                .map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {memberships.map((plan, index) => (
                      <td
                        key={plan.id}
                        data-current={comparisonPlan === index}
                        onPointerEnter={() => setComparisonPlan(index)}
                      >
                        <span>{row.value(plan)}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              {membershipSharedBenefits.map((benefit) => (
                <tr key={benefit} className="comparison-shared-row">
                  <th scope="row">{benefit}</th>
                  {memberships.map((plan, index) => (
                    <td
                      key={plan.id}
                      data-current={comparisonPlan === index}
                      onPointerEnter={() => setComparisonPlan(index)}
                    >
                      <span className="comparison-included">
                        <Check size={16} aria-hidden="true" /> Incluido
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Conoce tu plan</th>
                {memberships.map((plan, index) => (
                  <td key={plan.id} data-current={comparisonPlan === index}>
                    <button
                      type="button"
                      className="comparison-benefits"
                      onClick={() => setSelected(plan)}
                      onFocus={() => setComparisonPlan(index)}
                      aria-label={`Ver beneficios de ${plan.name}`}
                    >
                      Ver beneficios <Plus size={14} aria-hidden="true" />
                    </button>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="membership-dialog animated-dialog"
        aria-labelledby="membership-dialog-title"
        aria-describedby="membership-dialog-description"
        onAnimationEnd={onAnimationEnd}
        onCancel={(event) => {
          event.preventDefault();
          closeBenefits();
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const box = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          )
            closeBenefits();
        }}
      >
        {selected && (
          <>
            <header className="membership-dialog-header">
              <div>
                <p className="eyebrow">TODOS LOS BENEFICIOS</p>
                <h2 id="membership-dialog-title">{selected.name}</h2>
              </div>
              <button
                type="button"
                className="membership-dialog-close"
                onClick={closeBenefits}
                aria-label="Cerrar beneficios"
              >
                <X size={21} aria-hidden="true" />
              </button>
            </header>
            <div className="membership-dialog-body">
              <p className="membership-dialog-price">
                <strong>{membershipPrice(selected.price)}</strong>
                <span>/ mes</span>
              </p>
              <div
                id="membership-dialog-description"
                className="membership-dialog-description"
              >
                <strong>{selected.allowance}</strong>
                <p>{selected.availability}</p>
              </div>
              <h3>Tu membresía incluye</h3>
              <ul>
                {[...selected.highlights, ...selected.benefits].map(
                  (benefit) => (
                    <li key={benefit}>
                      <Check size={17} aria-hidden="true" />
                      <span>{benefit}</span>
                    </li>
                  ),
                )}
              </ul>
              <h3>También disfrutas de</h3>
              <ul>
                {membershipSharedBenefits.map((benefit) => (
                  <li key={benefit}>
                    <Check size={17} aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              <a
                className="membership-contact"
                href={contactHref(selected)}
                target="_blank"
                rel="noreferrer"
                aria-label={`Consultar membresía ${selected.name} por WhatsApp`}
              >
                <MessageCircle size={17} aria-hidden="true" />
                Consultar membresía
              </a>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
