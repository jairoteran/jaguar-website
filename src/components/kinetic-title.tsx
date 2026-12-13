"use client";

import { useEffect, useRef } from "react";

const words = ["EL ESTILO", "ES TU", "INSTINTO."];

export function KineticTitle() {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const hero = heading.current?.closest<HTMLElement>(".cinema-hero");
    if (!hero) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let height = hero.offsetHeight;
    let current = 0;
    let target = 0;
    function paint() {
      frame = 0;
      if (
        motion.matches ||
        document.documentElement.classList.contains("jaguar-intro-active")
      )
        return;
      target = Math.min(1, Math.max(0, window.scrollY / height));
      // Only this scene eases toward scroll; the document itself stays native.
      current = target >= 1 ? target : current + (target - current) * 0.18;
      hero!.style.setProperty("--kinetic-scroll", current.toFixed(4));
      if (Math.abs(target - current) > 0.001)
        frame = requestAnimationFrame(paint);
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function resize() {
      height = hero!.offsetHeight;
      scroll();
    }
    function preference() {
      if (motion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        hero!.style.removeProperty("--kinetic-scroll");
      } else scroll();
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("jaguar:intro-finished", scroll);
    motion.addEventListener("change", preference);
    scroll();
    return () => {
      cancelAnimationFrame(frame);
      hero.style.removeProperty("--kinetic-scroll");
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("jaguar:intro-finished", scroll);
      motion.removeEventListener("change", preference);
    };
  }, []);

  return (
    <h1 id="home-title" ref={heading} aria-label="El estilo es tu instinto.">
      {words.map((word, index) => (
        <span
          className={`kinetic-line kinetic-line-${index}`}
          data-kinetic-line={index}
          key={word}
          aria-hidden="true"
        >
          <span className="kinetic-ink">{word}</span>
        </span>
      ))}
    </h1>
  );
}
