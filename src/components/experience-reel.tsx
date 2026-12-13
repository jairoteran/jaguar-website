"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import styles from "./experience-lateral.module.css";

const scenes = [
  {
    id: "care",
    label: "Cuidado personal",
    title: "CUIDADO PERSONAL.",
    copy: "Asesoría, corte y barba. Nos cuentas qué buscas y cuidamos cada detalle del acabado.",
    image: "/images/hero.jpg",
    alt: "Un profesional perfila la barba con tijera",
  },
  {
    id: "lounge",
    label: "Espacios recreativos",
    title: "TIEMPO PARA TI.",
    copy: "PlayStation y espacios recreativos para disfrutar y compartir durante tu visita.",
    image: "/images/jaguar-lounge.webp",
    alt: "Detalle ilustrativo de un espacio de descanso con PlayStation",
  },
  {
    id: "drinks",
    label: "Bebidas y shisha",
    title: "QUÉDATE UN MOMENTO.",
    copy: "Bebidas y preparación de hookah / shisha para acompañar tu momento en el estudio.",
    image: "/images/jaguar-lounge.webp",
    alt: "Detalle ilustrativo de una bebida en el espacio de descanso",
  },
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));
function ease(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

/** Second motion study: three lateral scenes driven by native vertical scrolling. */
export function ExperienceReel() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const active = useRef(0);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const root = section.current;
    const strip = track.current;
    if (!root || !strip) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let top = 0;
    let distance = 1;
    let header = 0;
    let current = 0;
    let lastTime = 0;
    let near = false;
    function measure() {
      top = root!.getBoundingClientRect().top + window.scrollY;
      const stage = root!.querySelector<HTMLElement>(
        "[data-experience-stage]",
      )!;
      header =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--site-header-compact-height",
          ),
        ) || 78;
      distance = Math.max(1, root!.offsetHeight - stage.offsetHeight);
      schedule();
    }
    function paint(time: number) {
      frame = 0;
      if (motion.matches) return;
      const target = clamp((window.scrollY + header - top) / distance);
      const dt = Math.min(50, Math.max(1, time - (lastTime || time - 16)));
      lastTime = time;
      current =
        !near || Math.abs(target - current) > 0.75
          ? target
          : current + (target - current) * (1 - Math.exp(-dt / 75));
      const offset = ease(0.15, 0.4, current) + ease(0.6, 0.85, current);
      strip!.style.transform = `translate3d(${-offset * 100}%,0,0)`;
      const index = Math.round(offset);
      if (active.current !== index) {
        active.current = index;
        setSelected(index);
      }
      if (near && Math.abs(target - current) > 0.001)
        frame = requestAnimationFrame(paint);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function preference() {
      if (motion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        strip!.style.removeProperty("transform");
      }
      measure();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) measure();
      },
      { rootMargin: "100px" },
    );
    observer.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    motion.addEventListener("change", preference);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      motion.removeEventListener("change", preference);
      strip.style.removeProperty("transform");
    };
  }, []);

  function choose(index: number) {
    const root = section.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document
        .getElementById(`experience-slide-${scenes[index].id}`)
        ?.scrollIntoView({ behavior: "instant" });
      return;
    }
    const stage = root.querySelector<HTMLElement>("[data-experience-stage]")!;
    const header =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--site-header-compact-height",
        ),
      ) || 78;
    const top = root.getBoundingClientRect().top + window.scrollY - header;
    window.scrollTo({
      top: top + (root.offsetHeight - stage.offsetHeight) * [0, 0.5, 1][index],
      behavior: "smooth",
    });
  }

  return (
    <section
      ref={section}
      id="experiencia"
      className={styles.section}
      aria-labelledby="experience-title"
    >
      <h2 id="experience-title" className="sr-only">
        La experiencia Jaguar
      </h2>
      <div className={styles.stage} data-experience-stage>
        <div className={styles.track} ref={track}>
          {scenes.map((scene, index) => (
            <article
              key={scene.id}
              id={`experience-slide-${scene.id}`}
              className={`${styles.scene} ${styles[scene.id]}`}
            >
              <Image
                src={scene.image}
                fill
                sizes="100vw"
                alt={scene.alt}
                loading="eager"
                data-source={index ? "illustration" : undefined}
              />
              <div className={styles.shade} aria-hidden="true" />
              <span className={styles.label}>
                0{index + 1} / LA EXPERIENCIA JAGUAR
              </span>
              <div className={styles.copy}>
                <h3>{scene.title}</h3>
                <p>{scene.copy}</p>
              </div>
            </article>
          ))}
        </div>
        <nav
          className={styles.navigation}
          aria-label="Escenas de la experiencia"
        >
          {scenes.map((scene, index) => (
            <button
              type="button"
              key={scene.id}
              aria-pressed={selected === index}
              aria-controls={`experience-slide-${scene.id}`}
              onClick={() => choose(index)}
            >
              <span>0{index + 1}</span>
              {scene.label}
            </button>
          ))}
        </nav>
        <a
          className={styles.action}
          data-active={selected === 2}
          href="#servicios"
        >
          Encuentra tu servicio <ArrowUpRight size={19} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
