"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Menu,
  X,
  Plus,
  Check,
  ChevronUp,
  Clock,
  MapPin,
  MessageCircle,
  Instagram,
  Phone,
  Mail,
  Gift,
  Pause,
  Play,
} from "lucide-react";
import { Button } from "./ui/button";
import { BookingDialog } from "./booking-dialog";
import { BrandIntro } from "./brand-intro";
import { services, business } from "@/lib/catalog";

const links = [
  ["servicios", "Servicios"],
  ["experiencia", "Experiencia"],
  ["fidelidad", "Fidelidad"],
  ["contacto", "Contacto"],
];

function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`wordmark-window ${light ? "light" : ""}`}>
      <Image
        src="/brand/jaguar-logo-transparente.png"
        width={1254}
        height={1254}
        sizes="360px"
        alt="Jaguar Society Studio"
      />
    </span>
  );
}

export function Landing({
  loyalty,
}: {
  loyalty: {
    pointsPerVisit: number;
    rewardThreshold: number;
    rewardLabel: string;
  };
}) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("inicio");
  const [stripePaused, setStripePaused] = useState(false);
  const [selection, setSelection] = useState({ service: "", revision: 0 });
  const [bookingOpen, setBookingOpen] = useState(false);
  const hasAddress = business.address !== "Dirección por confirmar";
  const mapQuery =
    business.mapQuery || (hasAddress ? business.address : "Guayaquil, Ecuador");
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const visitsForReward = Math.ceil(
    loyalty.rewardThreshold / loyalty.pointsPerVisit,
  );
  const whatsappHref = `https://wa.me/${business.phone.replace(/\D/g, "")}?text=${encodeURIComponent("Hola, quisiera información sobre los servicios de Jaguar Society Studio.")}`;
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 40);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            reveal.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((e) => reveal.observe(e));
    const sections = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-15% 0px -60% 0px" },
    );
    document
      .querySelectorAll("section[id]")
      .forEach((e) => sections.observe(e));
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", close);
      reveal.disconnect();
      sections.disconnect();
    };
  }, []);

  function chooseService(id: string) {
    setSelection((previous) => ({
      service: id,
      revision: previous.revision + 1,
    }));
    setMenu(false);
    setBookingOpen(true);
  }

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Saltar al contenido
      </a>
      <BrandIntro />
      <header
        className={`site-header ${scrolled ? "is-scrolled" : ""} ${active === "inicio" ? "is-home" : ""}`}
      >
        <a
          href="#inicio"
          className="site-brand"
          aria-label="Jaguar Society Studio, inicio"
        >
          <Wordmark light={active === "inicio"} />
        </a>
        <nav className="site-nav" aria-label="Navegación principal">
          {links.map(([id, name]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="site-header-actions">
          <button
            type="button"
            className="reserve-link"
            onClick={() => chooseService("")}
          >
            Agendar
          </button>
          <button
            className="site-menu-button"
            onClick={() => setMenu(!menu)}
            aria-label={menu ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menu}
            aria-controls="site-mobile-nav"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          id="site-mobile-nav"
          className={`site-mobile-nav ${menu ? "is-open" : ""}`}
          aria-label="Navegación móvil"
          inert={!menu}
        >
          {links.map(([id, name]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
              {name}
            </a>
          ))}
          <button
            type="button"
            className="mobile-booking-link"
            onClick={() => chooseService("")}
          >
            Agendar
          </button>
        </nav>
      </header>

      <main id="main">
        <section id="inicio" className="identity-hero home-unified">
          <div className="identity-art">
            <Image
              className="jaguar-art"
              src="/brand/original-15.png"
              width={3000}
              height={3000}
              unoptimized
              alt="Símbolo de Jaguar: medio rostro de un jaguar, con su ojo y manchas estilizadas"
              preload
            />
          </div>
          <div className="identity-copy">
            <div className="home-headline">
              <p className="eyebrow">BARBERÍA · ESTILO · CUIDADO PERSONAL</p>
              <h1>
                EL ESTILO ES
                <br />
                <span>TU INSTINTO.</span>
              </h1>
            </div>
            <div className="identity-copy-bottom">
              <p>
                Precisión en cada corte.
                <br />
                Carácter en cada detalle.
                <br />
                Tu próxima versión empieza aquí.
              </p>
              <Button onClick={() => chooseService("")}>
                Agendar mi visita
              </Button>
            </div>
          </div>
          <a className="identity-explore" href="#servicios">
            DESCUBRE TU PRÓXIMO RITUAL <Plus size={16} />
          </a>
        </section>

        <div className={`brand-line ${stripePaused ? "stripe-paused" : ""}`}>
          <div className="brand-line-track">
            {[0, 1].map((copy) => (
              <div
                className="brand-line-group"
                aria-hidden={copy === 1 ? true : undefined}
                key={copy}
              >
                {[
                  "PRECISIÓN",
                  "CARÁCTER",
                  "IDENTIDAD",
                  "JAGUAR SOCIETY STUDIO",
                ].map((word) => (
                  <span className="brand-line-item" key={word}>
                    <span>{word}</span>
                    <Plus size={13} aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="stripe-toggle"
            aria-label={
              stripePaused
                ? "Reanudar movimiento de la franja"
                : "Pausar movimiento de la franja"
            }
            onClick={() => setStripePaused(!stripePaused)}
          >
            {stripePaused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </div>

        <section id="servicios" className="ritual-section page-padding">
          <div className="ritual-editorial" data-reveal>
            <p className="eyebrow">ELIGE TU RITUAL</p>
            <h2>
              UN CORTE.
              <br />
              TU FIRMA.
            </h2>
            <p>
              Tu imagen habla por ti. Selecciona el servicio que va contigo para
              agendar tu visita.
            </p>
            <div className="ritual-photo">
              <Image
                src="/images/cut.jpg"
                fill
                sizes="(max-width:700px) 90vw, 35vw"
                alt="Detalle del trabajo de barbería y cuidado personal"
              />
            </div>
            <span className="image-caption">
              LA DIFERENCIA ESTÁ EN EL DETALLE.
            </span>
          </div>
          <div className="ritual-menu" data-reveal>
            {services.map((s, index) => (
              <article
                className="ritual-row"
                key={s.id}
                style={{ "--delay": `${index * 90}ms` } as React.CSSProperties}
              >
                <div className="ritual-row-top">
                  <h3>{s.name}</h3>
                  <span className="ritual-price">${s.price}</span>
                </div>
                <p id={`service-description-${s.id}`}>{s.description}</p>
                <div className="ritual-row-bottom">
                  <span>
                    <Clock size={14} /> {s.duration} min
                  </span>
                  <span className="ritual-selection-mark" aria-hidden="true">
                    <Plus size={16} />
                  </span>
                </div>
                <button
                  type="button"
                  className="ritual-select"
                  aria-label={`Agendar ${s.name}`}
                  aria-describedby={`service-description-${s.id}`}
                  aria-haspopup="dialog"
                  onClick={() => chooseService(s.id)}
                />
              </article>
            ))}
            <p className="sample-note">
              Servicios y precios de muestra, pendientes de confirmación del
              estudio.
            </p>
          </div>
        </section>

        <section id="experiencia" className="studio-editorial">
          <div className="studio-editorial-image" data-reveal>
            <Image
              src="/images/hero.jpg"
              fill
              sizes="(max-width:700px) 100vw, 60vw"
              alt="La precisión de un profesional durante un ritual de barba"
            />
            <span>EL TIEMPO ES TUYO.</span>
          </div>
          <div className="studio-editorial-copy page-padding" data-reveal>
            <p className="eyebrow">LA EXPERIENCIA JAGUAR</p>
            <h2>
              TU ESTILO.
              <br />
              <span>EN BUENAS MANOS.</span>
            </h2>
            <p>
              Un espacio para tomar asiento, bajar el ritmo y dejarte cuidar.
              Técnica, atención y una forma propia de entender la barbería.
            </p>
            <ul className="experience-details">
              <li>
                <Check size={18} />
                <div>
                  <h3>Primero, te escuchamos.</h3>
                  <p>
                    Tu rutina, tu estilo y lo que buscas en tu próxima visita.
                  </p>
                </div>
              </li>
              <li>
                <Check size={18} />
                <div>
                  <h3>Técnica con intención.</h3>
                  <p>Corte, barba y acabado pensados para tu imagen.</p>
                </div>
              </li>
              <li>
                <Check size={18} />
                <div>
                  <h3>Un momento para ti.</h3>
                  <p>Atención cercana y cuidado en cada detalle.</p>
                </div>
              </li>
            </ul>
            <button
              type="button"
              className="underlined-link"
              onClick={() => chooseService("")}
            >
              Agendar mi visita <Plus size={18} />
            </button>
          </div>
        </section>

        <section id="fidelidad" className="society-section page-padding">
          <div className="society-copy" data-reveal>
            <p className="eyebrow">ASÍ FUNCIONA JAGUAR SOCIETY</p>
            <h2>
              TU VISITA.
              <br />
              <span>TU RECOMPENSA.</span>
            </h2>
            <p>
              Cuidar tu estilo tiene recompensa. Visítanos, acumula puntos y
              disfruta de un detalle de parte del estudio.
            </p>
            <div className="loyalty-equation">
              <span>1 visita completada</span>
              <span aria-hidden="true">=</span>
              <strong>{loyalty.pointsPerVisit} puntos</strong>
            </div>
            <p className="sample-note">
              Método inicial de ejemplo, pendiente de confirmación del estudio.
            </p>
          </div>
          <div className="loyalty-method" data-reveal>
            <ol className="loyalty-steps">
              <li>
                <span className="method-number">1</span>
                <div>
                  <h3>Disfruta tu servicio</h3>
                  <p>
                    Reserva tu cita y visítanos para tu corte, barba o
                    experiencia Jaguar.
                  </p>
                </div>
              </li>
              <li>
                <span className="method-number">2</span>
                <div>
                  <h3>Suma {loyalty.pointsPerVisit} puntos</h3>
                  <p>
                    Al completar la visita, el equipo registra tus puntos.
                    Reservar una cita todavía no suma.
                  </p>
                </div>
              </li>
              <li>
                <span className="method-number">3</span>
                <div>
                  <h3>Canjea al llegar a {loyalty.rewardThreshold}</h3>
                  <p>
                    Pide tu recompensa al equipo:{" "}
                    <strong>{loyalty.rewardLabel.toLowerCase()}</strong>. Al
                    canjear, se descuentan {loyalty.rewardThreshold} puntos.
                  </p>
                </div>
              </li>
            </ol>
            <div className="reward-explainer">
              <Gift size={26} strokeWidth={1.5} />
              <div>
                <strong>
                  {visitsForReward} visitas · {loyalty.rewardThreshold} puntos
                </strong>
                <span>
                  {loyalty.rewardLabel}. Consulta tu saldo directamente en el
                  estudio.
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="contacto"
          className="visit-section page-padding"
          data-reveal
        >
          <div className="visit-heading">
            <p className="eyebrow">NOS VEMOS EN EL ESTUDIO</p>
            <h2>
              TU LUGAR.
              <br />
              TE ESPERAMOS.
            </h2>
            <p>
              Encuentra el estudio, elige tu momento y ponte en contacto con
              nosotros.
            </p>
          </div>
          <div className="visit-map">
            <iframe
              title={
                hasAddress || business.mapQuery
                  ? "Ubicación de Jaguar Society Studio"
                  : "Mapa de referencia de Guayaquil, ubicación de ejemplo"
              }
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className="map-caption">
              <span>
                {hasAddress || business.mapQuery
                  ? "Ubicación del estudio"
                  : "Mapa de ejemplo · Guayaquil"}
              </span>
              <a href={mapHref} target="_blank" rel="noreferrer">
                {hasAddress || business.mapQuery
                  ? "Cómo llegar"
                  : "Abrir mapa de referencia"}
              </a>
            </div>
          </div>
          <div className="visit-details">
            <div>
              <MapPin size={20} />
              <h3>Encuéntranos</h3>
              <p>
                {hasAddress ? business.address : "Av. Principal 123, Guayaquil"}
              </p>
              {!hasAddress && <small>Dirección de ejemplo</small>}
            </div>
            <div>
              <Clock size={20} />
              <h3>Horario del estudio</h3>
              <p>{business.hours}</p>
              <small>Horario inicial de referencia.</small>
            </div>
            <div>
              <Phone size={20} />
              <h3>Teléfono y WhatsApp</h3>
              {business.phone ? (
                <>
                  <a href={`tel:${business.phone.replace(/[^+\d]/g, "")}`}>
                    {business.phone}
                  </a>
                  <a
                    className="contact-whatsapp"
                    href={`https://wa.me/${business.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={15} />
                    Escribir por WhatsApp
                  </a>
                </>
              ) : (
                <>
                  <p>+593 XX XXX XXXX</p>
                  <small>Teléfono de ejemplo</small>
                </>
              )}
            </div>
            <div>
              <Mail size={20} />
              <h3>Correo electrónico</h3>
              {business.email ? (
                <a href={`mailto:${business.email}`}>{business.email}</a>
              ) : (
                <>
                  <p>hola@jaguar.example</p>
                  <small>Correo de ejemplo</small>
                </>
              )}
              {business.instagram && (
                <a href={business.instagram} target="_blank" rel="noreferrer">
                  <Instagram size={16} /> Instagram
                </a>
              )}
            </div>
          </div>
        </section>
      </main>
      <BookingDialog
        open={bookingOpen}
        service={selection.service}
        revision={selection.revision}
        onClose={() => setBookingOpen(false)}
      />

      <footer className="site-footer page-padding">
        <div className="footer-statement" data-reveal>
          DEJA
          <br />
          <span>TU HUELLA.</span>
        </div>
        <div className="site-footer-bottom">
          <a
            href="#inicio"
            aria-label="Jaguar Society Studio, volver al inicio"
          >
            <Wordmark light />
          </a>
          <span>© {new Date().getFullYear()} Jaguar Society Studio</span>
          <span className="footer-signoff">Barbería y cuidado personal.</span>
        </div>
      </footer>
      <a
        className="whatsapp-shortcut"
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label={
          business.phone
            ? "Escribir al estudio por WhatsApp"
            : "Abrir WhatsApp con un mensaje preparado"
        }
      >
        <svg
          viewBox="0 0 24 24"
          width="26"
          height="26"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.8A8.5 8.5 0 1 1 20.5 11.6Z" />
          <path
            d="m8.3 7.4 1.4 2.7-1 1.1c.8 1.7 2 2.8 3.7 3.5l1.1-1.1 2.7 1.3c-.4 1.7-1.5 2.3-3 1.8-3.4-1.1-5.9-3.5-6.9-6.6-.4-1.2.3-2.3 2-2.7Z"
            strokeLinejoin="round"
          />
        </svg>
        <span className="whatsapp-tooltip">Hablemos por WhatsApp</span>
      </a>
      <a
        className={`back-top ${scrolled ? "shown" : ""}`}
        href="#inicio"
        aria-label="Volver arriba"
        tabIndex={scrolled ? 0 : -1}
      >
        <ChevronUp size={20} />
      </a>
    </div>
  );
}
