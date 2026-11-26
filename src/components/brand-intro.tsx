"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
function fade(start: number, end: number, progress: number) {
  const value = clamp((progress - start) / (end - start));
  return value * value * (3 - 2 * value);
}
function glide(start: number, end: number, progress: number) {
  const value = clamp((progress - start) / (end - start));
  return value * value * value * (value * (value * 6 - 15) + 10);
}

export function BrandIntro() {
  const intro = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = intro.current;
    if (!root) return;
    const hash = window.location.hash;
    // Keep direct links to reservations and other content usable.
    if (hash && hash !== "#inicio" && hash !== "#bienvenida") {
      root.classList.add("intro-bypassed");
      const anchorFrame = requestAnimationFrame(() => {
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: "instant" });
      });
      return () => cancelAnimationFrame(anchorFrame);
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const siblings = Array.from(root.parentElement?.children ?? [])
      .filter(
        (element): element is HTMLElement =>
          element instanceof HTMLElement && element !== root,
      )
      .map((element) => ({ element, inert: element.inert }));
    let frame = 0;
    let fallback = 0;
    let cancelled = false;
    let finished = false;
    let started: number | undefined;
    const symbolFrame = root.querySelector<HTMLElement>(".intro-symbol");
    const symbolOrigin = root.querySelector<HTMLElement>(".intro-origin");
    const symbolImage =
      root.querySelector<HTMLImageElement>(".intro-symbol img");
    const destinationImage =
      document.querySelector<HTMLImageElement>(".jaguar-art");

    function unlock() {
      html.classList.remove("jaguar-intro-active");
      html.style.overflow = previousOverflow;
      document.body.style.overflow = previousBodyOverflow;
      siblings.forEach(({ element, inert }) => {
        element.inert = inert;
      });
    }
    function finish(destination = "inicio") {
      if (finished || cancelled) return;
      finished = true;
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      root!.dataset.finished = "true";
      root!.classList.add("intro-bypassed");
      unlock();
      window.history.replaceState(null, "", `#${destination}`);
      if (destination === "inicio")
        window.scrollTo({ top: 0, behavior: "instant" });
      else
        document
          .getElementById(destination)
          ?.scrollIntoView({ behavior: "instant" });
    }
    function tick(time: number) {
      if (cancelled || finished) return;
      // Cancel any scroll already in flight when hydration started, keeping
      // Inicio underneath the final fade even after an early keyboard input.
      if (window.scrollY !== 0)
        window.scrollTo({ top: 0, behavior: "instant" });
      started ??= time;
      const progress = clamp((time - started) / 4000);
      const name = fade(0.1, 0.23, progress) * (1 - fade(0.34, 0.48, progress));
      const travel = glide(0.38, 0.98, progress);
      if (symbolFrame && symbolOrigin && symbolImage && destinationImage) {
        const start = symbolOrigin.getBoundingClientRect();
        const viewport = symbolFrame.getBoundingClientRect();
        const end = destinationImage.getBoundingClientRect();
        const size = start.height * 1.85;
        const startLeft = start.left + (start.width - size) / 2;
        const startTop = start.top + (start.height - size) / 2;
        symbolImage.style.width = `${size}px`;
        symbolImage.style.height = `${size}px`;
        symbolImage.style.left = `${startLeft - viewport.left}px`;
        symbolImage.style.top = `${startTop - viewport.top}px`;
        const x = (end.left - startLeft) * travel;
        const y = (end.top - startTop) * travel;
        const scale = 1 + (end.width / size - 1) * travel;
        symbolImage.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        const panel = destinationImage.parentElement!.getBoundingClientRect();
        const clipping = fade(0.68, 0.98, progress);
        const insets = [
          panel.top - viewport.top,
          viewport.right - panel.right,
          viewport.bottom - panel.bottom,
          panel.left - viewport.left,
        ]
          .map((value) => `${Math.max(0, value) * clipping}px`)
          .join(" ");
        symbolFrame.style.clipPath = `inset(${insets})`;
      }
      root!.style.setProperty(
        "--intro-symbol-opacity",
        fade(0, 0.12, progress).toFixed(4),
      );
      root!.style.setProperty("--intro-name-opacity", name.toFixed(4));
      root!.style.setProperty(
        "--intro-name-offset",
        `${((1 - fade(0.1, 0.23, progress)) * 8).toFixed(2)}px`,
      );
      root!.style.setProperty(
        "--intro-cover",
        (1 - glide(0.72, 0.98, progress)).toFixed(4),
      );
      root!.style.setProperty(
        "--intro-chrome",
        (1 - fade(0.32, 0.5, progress)).toFixed(4),
      );
      root!.dataset.chromeHidden = String(progress >= 0.52);
      if (progress >= 1) finish();
      else frame = requestAnimationFrame(tick);
    }
    function skip(event: MouseEvent) {
      if ((event.target as Element).closest(".intro-skip")) {
        event.preventDefault();
        finish();
      }
    }
    function preventScroll(event: KeyboardEvent) {
      if (finished) return;
      if (
        [
          "ArrowDown",
          "ArrowUp",
          "PageDown",
          "PageUp",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      )
        event.preventDefault();
    }
    function onMotionChange() {
      if (motion.matches) finish();
    }
    function onHashChange() {
      if (window.location.hash && window.location.hash !== "#bienvenida")
        finish(window.location.hash.slice(1));
    }

    if (motion.matches) {
      finish();
      return;
    }
    html.style.overflow = "hidden";
    html.classList.add("jaguar-intro-active");
    document.body.style.overflow = "hidden";
    siblings.forEach(({ element }) => {
      element.inert = true;
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    root.classList.add("intro-ready");
    root.addEventListener("click", skip);
    window.addEventListener("keydown", preventScroll);
    window.addEventListener("hashchange", onHashChange);
    motion.addEventListener("change", onMotionChange);
    // Start with decoded logos, with a timeout so an unavailable asset cannot
    // leave the visitor stuck on the welcome screen.
    fallback = window.setTimeout(() => {
      if (!cancelled && !finished && !frame)
        frame = requestAnimationFrame(tick);
    }, 1200);
    void Promise.all(
      Array.from(root.querySelectorAll("img")).map((img) =>
        img.decode().catch(() => {}),
      ),
    ).then(() => {
      if (cancelled || finished || frame) return;
      clearTimeout(fallback);
      frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      unlock();
      symbolImage?.removeAttribute("style");
      symbolFrame?.removeAttribute("style");
      root.removeEventListener("click", skip);
      window.removeEventListener("keydown", preventScroll);
      window.removeEventListener("hashchange", onHashChange);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <section
      className="brand-intro"
      id="bienvenida"
      ref={intro}
      aria-label="Bienvenido a Jaguar Society Studio"
    >
      <div className="intro-stage">
        <div className="intro-backdrop" aria-hidden="true" />
        <span className="intro-caption" aria-hidden="true">
          ESTILO POR NATURALEZA.
        </span>
        <a className="intro-skip" href="#inicio">
          Saltar introducción
        </a>
        <span className="intro-origin" aria-hidden="true" />
        <div className="intro-symbol" aria-hidden="true">
          <Image
            src="/brand/original-15.png"
            width={3000}
            height={3000}
            unoptimized
            alt=""
            preload
          />
        </div>
        <div className="intro-name" aria-hidden="true">
          <Image
            src="/brand/jaguar-logo-transparente.png"
            width={1254}
            height={1254}
            sizes="700px"
            unoptimized
            alt=""
            preload
          />
        </div>
        <p className="sr-only">
          Bienvenida automática. Al terminar se abrirá Inicio. Puedes saltar la
          introducción.
        </p>
      </div>
    </section>
  );
}
