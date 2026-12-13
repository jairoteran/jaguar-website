"use client";

import { useEffect, useRef, useState } from "react";
import type { ServiceDetailsSelection } from "./service-details-dialog";

export function useServiceCardHover(disabled: boolean) {
  const [details, setDetails] = useState<ServiceDetailsSelection | null>(null);
  const cursor = useRef<{ x: number; y: number } | null>(null);
  const blockedCard = useRef<number | null>(null);

  function showDetails(
    index: number,
    element: HTMLElement,
    interaction: "hover" | "click" = "click",
  ) {
    const { left, top, width, height } = element.getBoundingClientRect();
    setDetails({ index, origin: { left, top, width, height }, interaction });
  }

  function closeDetails() {
    blockedCard.current = details?.index ?? null;
    setDetails(null);
  }

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    let pending: HTMLElement | null = null;
    const clear = () => {
      clearTimeout(timer);
      pending = null;
    };
    const inspect = () => {
      frame = 0;
      if (
        disabled ||
        details ||
        document.documentElement.classList.contains("jaguar-intro-active") ||
        document.querySelector("dialog[open]")
      ) {
        clear();
        return;
      }
      const hit = cursor.current
        ? document.elementFromPoint(cursor.current.x, cursor.current.y)
        : document.querySelector(".ritual-row[data-service-card]:hover");
      const card =
        hit?.closest<HTMLElement>(".ritual-row[data-service-card]") ?? null;
      const index = card ? Number(card.dataset.serviceCard) : null;
      if (index !== blockedCard.current) blockedCard.current = null;
      if (
        !card ||
        index === blockedCard.current ||
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ) {
        clear();
        return;
      }
      if (pending === card) return;
      clear();
      pending = card;
      timer = setTimeout(() => {
        const rect = card.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= innerHeight || card.inert) return;
        const { left, top, width, height } = rect;
        setDetails({
          index: Number(card.dataset.serviceCard),
          origin: { left, top, width, height },
          interaction: "hover",
        });
      }, 350);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(inspect);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        cursor.current = null;
        clear();
        return;
      }
      cursor.current = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        cursor.current = null;
        clear();
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("jaguar:intro-finished", schedule);
    schedule();
    return () => {
      clear();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("jaguar:intro-finished", schedule);
    };
  }, [disabled, details]);

  return { details, showDetails, closeDetails };
}
