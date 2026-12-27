"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
const chapters = [
  {
    label: "El cuidado",
    title: "No es solo un corte.",
    copy: "Es encontrar tu estilo. Asesoría, corte y barba con atención a cada detalle.",
    clip: "jaguar-estudio",
  },
  {
    label: "Tu tiempo",
    title: "Haz una pausa.",
    copy: "PlayStation 5 y espacios recreativos para disfrutar el tiempo que pasas en Jaguar.",
    clip: "mando",
  },
  {
    label: "La experiencia",
    title: "Quédate un momento.",
    copy: "Bebidas y preparación de hookah / shisha para acompañar tu visita al estudio.",
    clip: "shisha",
  },
];

export function ExperienceFilm() {
  const [chapter, setChapter] = useState(0);

  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const video = root.current?.querySelector<HTMLVideoElement>(
      '.film-frame[data-active="true"] video',
    );
    if (!video) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      if (!visible || document.hidden || motion.matches) {
        video.pause();
        return;
      }
      video.muted = true;
      void video.play().catch(() => {
        /* El póster permanece visible si el navegador bloquea la reproducción. */
      });
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.32;
        update();
      },
      { threshold: [0, 0.32] },
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      video.pause();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, [chapter]);
  const activeChapter = useRef(0);
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let near = false;
    const paint = () => {
      frame = 0;
      if (media.matches || !near) return;
      const rect = section.getBoundingClientRect();
      const header =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--site-header-compact-height",
          ),
        ) || 78;
      const progress = Math.max(
        0,
        Math.min(
          1,
          (header - rect.top) / Math.max(1, rect.height - innerHeight + header),
        ),
      );
      const next = Math.min(2, Math.floor(progress * 3));
      if (activeChapter.current !== next) {
        activeChapter.current = next;
        setChapter(next);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const preference = () => {
      schedule();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) schedule();
      },
      { rootMargin: "100px" },
    );
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", preference);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", preference);
    };
  }, []);

  function chooseChapter(index: number) {
    const section = root.current;
    if (!section) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      activeChapter.current = index;
      setChapter(index);
      return;
    }
    const stage = section.querySelector<HTMLElement>(".film-stage")!;
    const header = parseFloat(getComputedStyle(stage).top) || 0;
    const top = section.getBoundingClientRect().top + window.scrollY - header;
    const distance = section.offsetHeight - stage.offsetHeight;
    window.scrollTo({
      top: top + distance * [0, 0.5, 0.9][index],
      behavior: "smooth",
    });
  }

  return (
    <section
      id="experiencia"
      className="experience-film"
      ref={root}
      aria-labelledby="experience-title"
      data-chapter={chapter + 1}
    >
      <h2 id="experience-title" className="sr-only">
        La experiencia Jaguar
      </h2>
      <div className="film-stage">
        <div className="film-picture">
          {chapters.map((scene, index) => (
            <div
              className={`film-frame film-frame-${index}`}
              data-active={chapter === index}
              aria-hidden={chapter !== index}
              key={scene.label}
            >
              <video
                className="film-preview"
                src={
                  "/videos/" + scene.clip + ".mp4" + (index === 0 ? "#t=3" : "")
                }
                poster={"/videos/" + scene.clip + ".webp"}
                muted
                playsInline
                loop
                preload="none"
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
        <div className="film-shade" aria-hidden="true" />
        <div className="film-topline">
          <span>0{chapter + 1} / 03 · LA EXPERIENCIA JAGUAR</span>
          <a href="#servicios">
            Descubre los servicios <ArrowUpRight size={17} />
          </a>
        </div>
        {chapters.map((scene, index) => (
          <div
            className="film-copy"
            key={scene.label}
            data-active={chapter === index}
            aria-hidden={chapter !== index}
          >
            <span className="film-overline">Un espacio para ti.</span>
            <h3>{scene.title}</h3>
            <p>{scene.copy}</p>
          </div>
        ))}

        <nav className="film-navigation" aria-label="La experiencia Jaguar">
          {chapters.map((scene, index) => (
            <button
              type="button"
              key={scene.label}
              aria-pressed={chapter === index}
              onClick={() => chooseChapter(index)}
            >
              <span>0{index + 1}</span>
              {scene.label}
              <ArrowUpRight size={18} />
            </button>
          ))}
        </nav>
        <p className="sr-only">
          Asesoría, cuidado personal, PlayStation 5, bebidas y preparación de
          hookah / shisha.
        </p>
      </div>
    </section>
  );
}
