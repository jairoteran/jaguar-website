"use client";

import { useState } from "react";
import { useAnimatedDialog } from "./use-animated-dialog";
import { Check, MessageCircle, Plus, X } from "lucide-react";
import { business } from "@/lib/catalog";
import {
  memberships,
  membershipPrice,
  membershipSharedBenefits,
} from "@/lib/memberships";

export function MembershipsSection() {
  const [selected, setSelected] = useState<(typeof memberships)[number] | null>(
    null,
  );
  const { dialog, close: closeBenefits, onAnimationEnd } = useAnimatedDialog(
    selected !== null,
    () => setSelected(null),
  );

  function contactHref(plan: (typeof memberships)[number]) {
    const message = `Hola, quisiera información sobre la membresía ${plan.name} de ${membershipPrice(plan.price)} al mes.`;
    return `https://wa.me/${business.phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  }

  return (
    <section id="membresias" className="membership-section page-padding">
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
          Cuatro membresías para hacer de Jaguar parte de tu rutina.
        </p>
      </header>
      <div className="membership-grid">
        {memberships.map((plan) => {
          return (
            <article
              className={`membership-card ${plan.id === "society" ? "membership-card-society" : ""}`}
              key={plan.id}
              aria-labelledby={`membership-${plan.id}`}
            >
              <h3 id={`membership-${plan.id}`}>{plan.name}</h3>
              <p className="membership-price">
                <strong>{membershipPrice(plan.price)}</strong>
                <span>/ mes</span>
              </p>
              <div className="membership-allowance">
                <h4>{plan.allowance}</h4>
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
                Ver todos los beneficios <Plus size={16} aria-hidden="true" />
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
          );
        })}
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
      <div className="membership-included">
        <p className="eyebrow">EN TODAS LAS MEMBRESÍAS</p>
        <p>
          Uso prioritario de espacios recreativos y PlayStation, bebidas y
          preparación de hookah / shisha.
        </p>
      </div>
    </section>
  );
}
