"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Check, Clock, X } from "lucide-react";
import { services } from "@/lib/catalog";
import { useAnimatedDialog } from "./use-animated-dialog";

export type ServiceDetailsSelection = {
  index: number;
  interaction: "hover" | "click";
  origin: { left: number; top: number; width: number; height: number };
};

const photos = [
  "/images/jaguar-editorial.webp",
  "/images/hero.jpg",
  "/images/cut.jpg",
];
const includes = [
  ["Corte con asesoramiento personalizado", "Bebida de cortesía"],
  ["Corte con asesoría", "Diseño y perfilado de barba y cejas", "Bebida VIP"],
  [
    "Corte y diseño de barba y cejas",
    "Limpieza facial",
    "Asesoría completa y personalizada",
    "Bebida premium",
  ],
];

export function ServiceDetailsDialog({
  selection,
  onClose,
  onBook,
}: {
  selection: ServiceDetailsSelection | null;
  onClose: () => void;
  onBook: (serviceId: string) => void;
}) {
  const { dialog, close, onAnimationEnd } = useAnimatedDialog(
    selection !== null,
    onClose,
  );
  const service = selection ? services[selection.index] : null;
  const entrance = useRef<Animation | null>(null);
  function closeDetails() {
    close();
    entrance.current?.cancel();
  }
  const closeAction = useRef(closeDetails);
  useEffect(() => {
    closeAction.current = closeDetails;
  });

  useEffect(() => {
    if (!selection || selection.interaction !== "hover") return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let entered = false;
    const readyAt = performance.now() + 600;
    let latestPointer: PointerEvent | undefined;
    const move = (event: PointerEvent) => {
      latestPointer = event;
      if (event.pointerType !== "mouse" || performance.now() < readyAt) return;
      const box = dialog.current?.getBoundingClientRect();
      if (!box) return;
      const inside = (rect: {
        left: number;
        top: number;
        width: number;
        height: number;
      }) =>
        event.clientX >= rect.left &&
        event.clientX <= rect.left + rect.width &&
        event.clientY >= rect.top &&
        event.clientY <= rect.top + rect.height;
      if (inside(box)) {
        entered = true;
        clearTimeout(timer);
        timer = undefined;
        return;
      }
      // Keep a short bridge from the source card until the pointer reaches the panel.
      if (!entered && inside(selection.origin)) return;
      if (!timer) timer = setTimeout(() => closeAction.current(), 160);
    };
    const blur = () => closeAction.current();
    const ready = setTimeout(() => {
      if (latestPointer) move(latestPointer);
    }, 620);
    const leaveWindow = (event: PointerEvent) => {
      if (!event.relatedTarget) closeAction.current();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", blur);
    window.addEventListener("pointerout", leaveWindow);
    return () => {
      clearTimeout(timer);
      clearTimeout(ready);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", blur);
      window.removeEventListener("pointerout", leaveWindow);
    };
  }, [selection, dialog]);

  useEffect(() => {
    const element = dialog.current;
    if (
      !element ||
      !selection ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const bounds = element.getBoundingClientRect();
    const origin = selection.origin;
    const animation = element.animate(
      [
        {
          transform: `translate(${origin.left + origin.width / 2 - bounds.left - bounds.width / 2}px, ${origin.top + origin.height / 2 - bounds.top - bounds.height / 2}px) scale(${origin.width / bounds.width}, ${origin.height / bounds.height})`,
          opacity: 0.8,
        },
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
      ],
      { duration: 580, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    entrance.current = animation;
    return () => animation.cancel();
  }, [selection, dialog]);

  return (
    <dialog
      ref={dialog}
      className="service-details-dialog animated-dialog"
      aria-labelledby="service-details-title"
      aria-describedby="service-details-description"
      onAnimationEnd={onAnimationEnd}
      onCancel={(event) => {
        event.preventDefault();
        closeDetails();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            closeDetails();
        }
      }}
    >
      {selection && service && (
        <>
          <div className="service-details-photo">
            <Image
              src={photos[selection.index]}
              fill
              sizes="(max-width:700px) 90vw, 42vw"
              alt=""
            />
          </div>
          <div className="service-details-copy">
            <p className="eyebrow">
              0{selection.index + 1} / TU EXPERIENCIA JAGUAR
            </p>
            <h2 id="service-details-title">{service.name}</h2>
            <p id="service-details-description">{service.description}</p>
            <span className="service-details-duration">
              <Clock size={16} aria-hidden="true" />
              {service.duration} minutos
            </span>
            <h3>Qué incluye</h3>
            <ul>
              {includes[selection.index].map((benefit) => (
                <li key={benefit}>
                  <Check size={16} aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>
            <button
              className="service-details-book"
              type="button"
              onClick={() => onBook(service.id)}
            >
              Elegir profesional <ArrowUpRight size={18} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className="service-details-close"
            aria-label="Cerrar detalles del servicio"
            onClick={closeDetails}
          >
            <X size={21} />
          </button>
        </>
      )}
    </dialog>
  );
}
