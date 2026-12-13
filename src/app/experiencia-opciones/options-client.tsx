"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import styles from "./options.module.css";

const options = [
  {
    name: "Persiana editorial",
    description:
      "La fotografía se revela en franjas verticales y el texto entra después. Una transición corta y marcada, sin ampliar la imagen.",
  },
  {
    name: "Recorrido lateral",
    description:
      "Cuidado, descanso y bebidas aparecen como tres escenas que avanzan de lado. El movimiento puede acompañar el scroll.",
  },
  {
    name: "Álbum en profundidad",
    description:
      "Las fotografías se superponen, se enderezan y ceden el lugar a la siguiente. Una composición más dinámica y menos rígida.",
  },
];

function Photograph({
  src,
  position = "center",
}: {
  src: string;
  position?: string;
}) {
  return (
    <Image
      src={src}
      alt=""
      fill
      loading="eager"
      sizes="(max-width:700px) 100vw, 1200px"
      style={{ objectFit: "cover", objectPosition: position }}
    />
  );
}

export function ExperienceOptions() {
  const [selected, setSelected] = useState(0);
  const [take, setTake] = useState(0);
  return (
    <main className={styles.lab}>
      <header className={styles.header}>
        <Link href="/#inicio">
          <ArrowLeft size={17} /> Volver a Jaguar
        </Link>
        <span>PRUEBAS DE EXPERIENCIA</span>
      </header>
      <div className={styles.intro}>
        <p>JAGUAR / MOTION STUDIES</p>
        <h1>Tres formas de contar la experiencia.</h1>
        <p>
          Selecciona una opción para verla en movimiento. Estas pruebas no
          sustituyen la sección actual.
        </p>
      </div>
      <div className={styles.choices} aria-label="Opciones de animación">
        {options.map((option, index) => (
          <button
            key={option.name}
            type="button"
            aria-pressed={selected === index}
            onClick={() => {
              setSelected(index);
              setTake(0);
            }}
          >
            <span>0{index + 1}</span>
            {option.name}
          </button>
        ))}
      </div>
      <section className={styles.preview} aria-labelledby="option-title">
        <div className={styles.previewHeader}>
          <div>
            <h2 id="option-title">{options[selected].name}</h2>
            <p>{options[selected].description}</p>
          </div>
          <button type="button" onClick={() => setTake((value) => value + 1)}>
            <RotateCcw size={16} /> Repetir
          </button>
        </div>
        <div
          key={`${selected}-${take}`}
          className={`${styles.stage} ${styles[`option${selected}`]}`}
          aria-label={`Vista animada: ${options[selected].name}`}
        >
          {selected === 0 && (
            <>
              <div className={styles.shutters} aria-hidden="true">
                {[0, 1, 2, 3, 4].map((index) => (
                  <div
                    key={index}
                    style={{ "--slice": index } as React.CSSProperties}
                  >
                    <div>
                      <Photograph
                        src="/images/hero.jpg"
                        position="center 35%"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className={styles.editorialType}>
                <span>01 / EL ESTUDIO</span>
                <h3>
                  LA EXPERIENCIA
                  <br />
                  JAGUAR.
                </h3>
                <p>
                  Asesoría, corte y barba.
                  <br />
                  Un espacio para disfrutar tu visita.
                </p>
              </div>
              <div className={styles.benefitStrip}>
                <span>Cuidado personal</span>
                <span>PlayStation</span>
                <span>Bebidas y shisha</span>
              </div>
            </>
          )}
          {selected === 1 && (
            <div className={styles.horizontalTrack}>
              {[
                {
                  src: "/images/hero.jpg",
                  title: "CUIDADO PERSONAL.",
                  copy: "Asesoría, corte y barba, con atención a cada detalle.",
                  position: "center",
                },
                {
                  src: "/images/jaguar-lounge.webp",
                  title: "TIEMPO PARA TI.",
                  copy: "PlayStation y espacios recreativos para compartir.",
                  position: "center 55%",
                },
                {
                  src: "/images/jaguar-lounge.webp",
                  title: "QUÉDATE UN MOMENTO.",
                  copy: "Bebidas y preparación de hookah / shisha.",
                  position: "right 30%",
                },
              ].map((scene, index) => (
                <div className={styles.horizontalScene} key={scene.title}>
                  <Photograph src={scene.src} position={scene.position} />
                  <div className={styles.sceneShade} />
                  <div>
                    <span>0{index + 1} / LA EXPERIENCIA JAGUAR</span>
                    <h3>{scene.title}</h3>
                    <p>{scene.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {selected === 2 && (
            <>
              <span className={styles.stackLabel}>JAGUAR / SOCIETY STUDIO</span>
              <div className={`${styles.stackPhoto} ${styles.stackBack}`}>
                <Photograph
                  src="/images/jaguar-lounge.webp"
                  position="center 60%"
                />
                <span>02 — TIEMPO PARA TI</span>
              </div>
              <div className={`${styles.stackPhoto} ${styles.stackFront}`}>
                <Photograph src="/images/hero.jpg" />
                <span>01 — CUIDADO PERSONAL</span>
              </div>
              <p className={styles.stackFootnote}>
                Cuidado personal · Espacios recreativos · Bebidas y shisha
              </p>
            </>
          )}
        </div>
      </section>
      <p className={styles.note}>
        Las imágenes de descanso son ilustrativas. La animación final se
        adaptará al móvil y a la preferencia de movimiento reducido.
      </p>
    </main>
  );
}
