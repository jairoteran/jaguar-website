"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { JaguarMark } from "./jaguar-mark";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
function ease(start: number, end: number, progress: number) {
  const t = clamp((progress - start) / (end - start));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function BrandIntro() {
  const intro = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = intro.current;
    if (!root) return;
    const hash = window.location.hash;
    if (hash && !["#inicio", "#bienvenida"].includes(hash)) {
      root.classList.add("intro-bypassed");
      const frame = requestAnimationFrame(() =>
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: "instant" }),
      );
      return () => cancelAnimationFrame(frame);
    }
    const html = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const previousOverflow = html.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const siblings = Array.from(root.parentElement?.children ?? [])
      .filter(
        (element): element is HTMLElement =>
          element instanceof HTMLElement && element !== root,
      )
      .map((element) => ({ element, inert: element.inert }));
    const animations: Animation[] = [];
    let cancelled = false;
    let finished = false;
    let running = false;
    let fallback = 0;
    const initialWidth = window.innerWidth;
    const mark = root.querySelector<HTMLElement>(".intro-eye-mark");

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
      clearTimeout(fallback);
      root!.dataset.finished = "true";
      root!.classList.add("intro-bypassed");
      animations.forEach((animation) => animation.cancel());
      unlock();
      window.history.replaceState(null, "", `#${destination}`);
      if (destination === "inicio")
        window.scrollTo({ top: 0, behavior: "instant" });
      else
        document
          .getElementById(destination)
          ?.scrollIntoView({ behavior: "instant" });
      window.dispatchEvent(new Event("jaguar:intro-finished"));
    }
    function start() {
      if (cancelled || finished || running) return;
      running = true;
      clearTimeout(fallback);
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const markHeight = Math.min(height * 0.51, 460);
      const markWidth = (markHeight * 960) / 1412;
      const left = (width - markWidth) / 2;
      const top = height * 0.15;
      if (mark)
        Object.assign(mark.style, {
          width: `${markWidth}px`,
          height: `${markHeight}px`,
          left: `${left}px`,
          top: `${top}px`,
        });
      const samples = Array.from({ length: 101 }, (_, index) => index / 100);
      function animate(
        element: Element | null,
        frames: (p: number) => Keyframe,
      ) {
        if (!element) return;
        const animation = element.animate(
          samples.map((p) => ({ offset: p, ...frames(p) })),
          { duration: 5000, fill: "both", easing: "linear" },
        );
        animations.push(animation);
        return animation;
      }
      root!
        .querySelectorAll("[data-jaguar-fragment]")
        .forEach((fragment, index) => {
          const angle = index * 2.399;
          // These short animations expire before the welcome screen fades out.
          // Holding 21 SVG transforms for the full intro forces unnecessary work.
          animations.push(
            fragment.animate(
              [
                {
                  opacity: 0,
                  transform: `translate(${Math.cos(angle) * 320}px, ${Math.sin(angle) * 320}px) rotate(${index % 2 ? 18 : -18}deg) scale(.6)`,
                },
                {
                  opacity: 1,
                  transform: "translate(0, 0) rotate(0deg) scale(1)",
                },
              ],
              {
                duration: 1050,
                delay: (index % 7) * 55,
                fill: "backwards",
                easing: "cubic-bezier(.22,1,.36,1)",
              },
            ),
          );
        });
      animate(mark, (p) => ({ opacity: 1 - ease(0.38, 0.56, p) }));
      animate(root!.querySelector(".intro-name"), (p) => ({
        opacity: ease(0.14, 0.28, p) * (1 - ease(0.34, 0.45, p)),
        transform: `translate(-50%, calc(-50% + ${(1 - ease(0.14, 0.28, p)) * 24}px))`,
      }));
      for (const element of root!.querySelectorAll(
        ".intro-caption, .intro-skip, .intro-coordinate",
      ))
        animate(element, (p) => ({ opacity: 1 - ease(0.38, 0.51, p) }));
      const cover = animate(root!.querySelector(".intro-backdrop"), (p) => ({
        opacity: 1 - ease(0.43, 0.69, p),
      }));
      // The title fades in as one block at its final position and size.
      animate(document.querySelector(".cinema-title h1"), (p) => ({
        opacity: ease(0.62, 0.8, p),
      }));
      animate(document.querySelector(".cinema-photograph"), (p) => ({
        opacity: ease(0.47, 0.78, p),
        transform: `translateY(${(1 - ease(0.47, 0.78, p)) * 24}px)`,
      }));
      animate(document.querySelector(".cinema-paper"), (p) => ({
        opacity: ease(0.43, 0.72, p),
      }));
      for (const selector of [
        ".cinema-action",
        ".cinema-title .eyebrow",
        ".cinema-discover",
      ])
        animate(document.querySelector(selector), (p) => ({
          opacity: ease(0.84, 0.99, p),
          transform: `translateY(${(1 - ease(0.84, 0.99, p)) * 24}px)`,
        }));
      if (cover) void cover.finished.then(() => finish()).catch(() => {});
      else finish();
    }
    function skip(event: MouseEvent) {
      if ((event.target as Element).closest(".intro-skip")) {
        event.preventDefault();
        finish();
      }
    }
    function onKey(event: KeyboardEvent) {
      if (finished) return;
      if (event.key === "Escape") {
        event.preventDefault();
        finish();
      } else if (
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
    function onResize() {
      if (window.innerWidth !== initialWidth) finish();
    }
    if (motion.matches) {
      finish();
      return;
    }
    html.classList.add("jaguar-intro-active");
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    siblings.forEach(({ element }) => {
      element.inert = true;
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    root.classList.add("intro-ready");
    root.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("resize", onResize);
    motion.addEventListener("change", onMotionChange);
    fallback = window.setTimeout(start, 1200);
    void Promise.all(
      Array.from(
        document.querySelectorAll<HTMLImageElement>(".intro-name img"),
      ).map((image) => image.decode().catch(() => {})),
    ).then(start);
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      animations.forEach((animation) => animation.cancel());
      unlock();
      mark?.removeAttribute("style");
      root.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("resize", onResize);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <section
      className="brand-intro eye-intro"
      id="bienvenida"
      ref={intro}
      aria-label="Bienvenido a Jaguar Society Studio"
    >
      <div className="intro-stage">
        <div className="intro-backdrop" aria-hidden="true" />
        <span className="intro-caption" aria-hidden="true">
          JAGUAR / SOCIETY STUDIO
        </span>
        <a className="intro-skip" href="#inicio">
          Saltar introducción
        </a>
        <div className="intro-eye-mark" aria-hidden="true">
          <JaguarMark fragmented />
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
        <span className="intro-coordinate" aria-hidden="true">
          ESTILO POR NATURALEZA. <span>01 — 05</span>
        </span>
        <p className="sr-only">
          Bienvenida automática. Al terminar se abrirá Inicio. Puedes saltar la
          introducción.
        </p>
      </div>
    </section>
  );
}
