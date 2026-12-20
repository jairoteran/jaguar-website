"use client";

import { usePrivacy, savePrivacy } from "@/lib/privacy-preferences";
import { PrivacyButton } from "./privacy-controls";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Menu,
  X,
  Plus,
  ChevronUp,
  Clock,
  MapPin,
  MessageCircle,
  Instagram,
  Mail,
  ArrowUpRight,
} from "lucide-react";
import { BookingDialog } from "./booking-dialog";
import { BrandIntro } from "./brand-intro";
import { KineticTitle } from "./kinetic-title";
import { ExperienceFilm } from "./experience-film";
import { JaguarMark } from "./jaguar-mark";
import { MembershipsSection } from "./memberships-section";
import { ServicesPanels } from "./services-panels";
import { business } from "@/lib/catalog";

const links = [
  ["inicio", "Inicio"],
  ["experiencia", "Experiencia"],
  ["servicios", "Servicios"],
  ["membresias", "Membresías"],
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
        unoptimized
      />
    </span>
  );
}

export function Landing() {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("inicio");
  const [selection, setSelection] = useState({ service: "", revision: 0 });
  const [bookingOpen, setBookingOpen] = useState(false);
  const privacy = usePrivacy();
  const mapLoaded = privacy.ready && privacy.maps;
  const setMapLoaded = (maps: boolean) =>
    savePrivacy({ maps, analytics: privacy.analytics });
  const hasAddress = business.address !== "Dirección por confirmar";
  const mapQuery =
    business.mapQuery || (hasAddress ? business.address : "Guayaquil, Ecuador");
  const mapHref =
    business.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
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
            const reducedMotion = window.matchMedia(
              "(prefers-reduced-motion: reduce)",
            ).matches;
            if (e.target.hasAttribute("data-depth") && !reducedMotion) {
              e.target.animate(
                [
                  {
                    opacity: 0,
                    transform: "translateY(24px)",
                  },
                  {
                    opacity: 1,
                    transform: "translateY(0)",
                  },
                ],
                {
                  duration: 850,
                  delay: Number(e.target.getAttribute("data-depth")) * 95,
                  easing: "cubic-bezier(.16,1,.3,1)",
                  fill: "backwards",
                },
              );
            }
            reveal.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    document
      .querySelectorAll("[data-reveal], [data-depth]")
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
    <div className="site jaguar-cinematic">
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
          <Wordmark />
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
          <a
            className="mobile-whatsapp-link"
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenu(false)}
          >
            <MessageCircle size={17} aria-hidden="true" /> Escribir por WhatsApp
          </a>
        </nav>
      </header>

      <main id="main">
        <section
          id="inicio"
          className="cinema-hero"
          aria-labelledby="home-title"
        >
          <div
            className="cinema-photograph cinema-brand-panel"
            role="img"
            aria-label="Símbolo de Jaguar Society Studio: medio rostro de un jaguar"
          >
            <div className="cinema-portrait" aria-hidden="true">
              <Image
                src="/images/jaguar-barber-chair.webp"
                fill
                sizes="100vw"
                alt=""
                priority
              />
            </div>
            <div className="cinema-symbol-ground" aria-hidden="true" />
            <JaguarMark className="cinema-brand-mark" />
            <span className="cinema-brand-caption" aria-hidden="true">
              JAGUAR / SOCIETY STUDIO
            </span>
          </div>
          <div className="cinema-paper" aria-hidden="true" />
          <div className="cinema-title">
            <p className="eyebrow">BARBERÍA · ESTILO · CUIDADO PERSONAL</p>
            <KineticTitle />
          </div>
          <div className="cinema-action">
            <p>Corte, cuidado y tiempo para ti.</p>
            <a className="cinema-cta" href="#servicios">
              Encuentra tu servicio{" "}
              <ArrowUpRight size={19} aria-hidden="true" />
            </a>
          </div>
          <a className="cinema-discover" href="#experiencia">
            Descubre Jaguar <span aria-hidden="true">↓</span>
          </a>
        </section>

        <div className="brand-line">
          <div className="brand-line-track">
            {[0, 1].map((copy) => (
              <div
                className="brand-line-group"
                aria-hidden={copy === 1 ? true : undefined}
                key={copy}
              >
                {Array.from({ length: 3 }, () => [
                  "PRECISIÓN",
                  "CARÁCTER",
                  "IDENTIDAD",
                  "JAGUAR SOCIETY STUDIO",
                ])
                  .flat()
                  .map((word, index) => (
                    <span
                      className="brand-line-item"
                      key={`${word}-${index}`}
                      aria-hidden={index >= 4 ? true : undefined}
                    >
                      <span>{word}</span>
                      <Plus size={13} aria-hidden="true" />
                    </span>
                  ))}
              </div>
            ))}
          </div>
        </div>

        <ExperienceFilm />

        <ServicesPanels onBook={chooseService} />

        <MembershipsSection />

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
            {mapLoaded ? (
              <iframe
                title={
                  hasAddress || business.mapQuery
                    ? "Ubicación de Jaguar Society Studio"
                    : "Mapa de Guayaquil"
                }
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=18&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer"
                allowFullScreen
              />
            ) : (
              <div className="map-privacy-placeholder">
                <MapPin size={32} strokeWidth={1.3} aria-hidden="true" />
                <h3>Encuentra tu próximo ritual.</h3>
                <p>
                  Has cerrado el mapa de Google. Puedes volver a cargarlo o
                  abrir la ubicación con «Cómo llegar». Google recibe datos
                  técnicos al cargar su mapa.
                </p>
                <button type="button" onClick={() => setMapLoaded(true)}>
                  Cargar mapa de Google
                </button>
                <a href="/cookies">Información sobre servicios externos</a>
              </div>
            )}
            {mapLoaded && (
              <button
                className="map-disconnect"
                type="button"
                onClick={() => setMapLoaded(false)}
              >
                Cerrar mapa
              </button>
            )}
            <div className="map-caption">
              <span>
                {hasAddress || business.mapQuery
                  ? "Ubicación del estudio"
                  : "Guayaquil, Ecuador"}
              </span>
              <a href={mapHref} target="_blank" rel="noreferrer">
                {hasAddress || business.mapQuery
                  ? "Cómo llegar"
                  : "Ver en Google Maps"}
              </a>
            </div>
          </div>
          <div className="visit-details">
            <div>
              <MapPin size={20} />
              <h3>Encuéntranos</h3>
              <a href={mapHref} target="_blank" rel="noreferrer">
                {business.address}
              </a>
            </div>
            <div>
              <Clock size={20} />
              <h3>Horario del estudio</h3>
              {business.openingHours.map((period) => (
                <p key={period.label}>
                  {period.label} · {period.display}
                </p>
              ))}
            </div>
            <div>
              <MessageCircle size={20} />
              <h3>WhatsApp</h3>
              {business.phone ? (
                <>
                  <a
                    className="contact-whatsapp"
                    href={`https://wa.me/${business.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {business.phone}
                  </a>
                </>
              ) : (
                <>
                  <p>+593 XX XXX XXXX</p>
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
          DEJA <br />
          <span>TU HUELLA.</span>
        </div>
        <div className="site-footer-bottom">
          <div className="footer-brand-group">
            <a
              href="#inicio"
              aria-label="Jaguar Society Studio, volver al inicio"
            >
              <Wordmark light />
            </a>
          </div>
          <nav className="footer-legal" aria-label="Información legal">
            <a href="/privacidad">Privacidad</a>
            <a href="/condiciones">Condiciones</a>
            <a href="/informacion-legal">Información legal</a>
            <a href="/accesibilidad">Accesibilidad</a>
            <a href="/cookies">Cookies</a>
            <PrivacyButton />
          </nav>
          <div className="footer-closing">
            <p className="footer-information">Barbería y cuidado personal.</p>
            <span className="footer-copyright">
              © {new Date().getFullYear()} Jaguar Society Studio
            </span>
          </div>
        </div>
      </footer>
      <div
        className="site-quick-actions"
        role="group"
        aria-label="Accesos rápidos"
      >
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
          <span className="quick-action-label">WhatsApp</span>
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
    </div>
  );
}
