"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Menu,
  X,
  Scissors,
  Clock,
  MapPin,
  Instagram,
  MessageCircle,
  Plus,
  ChevronUp,
  Check,
} from "lucide-react";
import { Button } from "./ui/button";
import { services, business } from "@/lib/catalog";
import { BookingForm } from "./booking-form";
const links = [
  ["servicios", "Servicios"],
  ["profesionales", "El equipo"],
  ["galeria", "El estudio"],
  ["fidelidad", "Fidelidad"],
  ["contacto", "Contacto"],
];
export function Landing() {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("inicio");
  const [selected, setSelected] = useState("");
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
      { threshold: 0.12 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((e) => reveal.observe(e));
    const sections = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-20% 0px -55% 0px" },
    );
    document
      .querySelectorAll("section[id]")
      .forEach((e) => sections.observe(e));
    return () => {
      window.removeEventListener("scroll", scroll);
      reveal.disconnect();
      sections.disconnect();
    };
  }, []);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main">
        Saltar al contenido
      </a>
      <header className={`header ${scrolled ? "scrolled" : ""}`}>
        <a
          href="#inicio"
          className="brand"
          aria-label="Jaguar Society Studio, inicio"
        >
          <span>
            JAGUAR<sup>®</sup>
          </span>
          <small>SOCIETY STUDIO</small>
        </a>
        <nav className="desktop-nav" aria-label="Navegación principal">
          {links.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="header-book" href="#reservas">
            Reserva tu cita
          </a>
          <button
            className="menu-toggle"
            aria-label={menu ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menu}
            aria-controls="mobile-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          id="mobile-nav"
          className={`mobile-nav ${menu ? "open" : ""}`}
          aria-label="Navegación móvil"
          inert={!menu}
        >
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
              {label}
            </a>
          ))}
          <a href="#reservas" onClick={() => setMenu(false)}>
            Reservar una cita
          </a>
        </nav>
      </header>
      <main id="main">
        <section id="inicio" className="hero">
          <Image
            className="hero-image"
            src="/images/hero.jpg"
            alt="El arte de la barbería: precisión y atención en cada corte"
            fill
            priority
            sizes="100vw"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow hero-enter">BARBERÍA & CUIDADO PERSONAL</p>
            <h1 className="hero-enter delay-1">
              El estilo se lleva.
              <br />
              El carácter <em>se siente.</em>
            </h1>
            <p className="hero-copy hero-enter delay-2">
              Más que un corte. Un ritual para quienes
              <br className="desktop-break" /> eligen ser ellos mismos.
            </p>
            <div className="hero-buttons hero-enter delay-3">
              <Button asChild>
                <a href="#reservas">Reserva tu experiencia</a>
              </Button>
              <a className="text-link" href="#servicios">
                Descubre Jaguar <Plus size={15} />
              </a>
            </div>
          </div>
          <div className="hero-bottom">
            <span>PRECISIÓN. ESTILO. IDENTIDAD.</span>
            <a href="#servicios">
              EXPLORA EL ESTUDIO <span className="scroll-line" />
            </a>
            <span>JAGUAR SOCIETY STUDIO</span>
          </div>
        </section>
        <div className="manifesto-strip">
          <span>UN ESPACIO PARA TI.</span>
          <span>UN ESTILO QUE TE DEFINE.</span>
          <span>BIENVENIDO A JAGUAR.</span>
        </div>
        <section className="intro section-shell" data-reveal>
          <div>
            <p className="eyebrow">LA ESENCIA JAGUAR</p>
            <h2>
              Tu imagen.
              <br />
              Tu propia <em>naturaleza.</em>
            </h2>
          </div>
          <div className="intro-right">
            <p>
              Hay algo que no se puede imitar: tu identidad. En Jaguar, cada
              detalle está pensado para expresarla.
            </p>
            <p className="muted">
              Técnica, cuidado y una forma distinta de entender la barbería. Un
              espacio donde bajar el ritmo y encontrar tu mejor versión.
            </p>
            <span className="signature">El cuidado está en los detalles.</span>
          </div>
        </section>
        <section id="servicios" className="services section-shell">
          <div className="section-heading" data-reveal>
            <div>
              <p className="eyebrow">HECHO A TU MEDIDA</p>
              <h2>
                Encuentra tu <em>ritual.</em>
              </h2>
            </div>
            <p>
              Cortes con intención.
              <br />
              Detalles con carácter.
            </p>
          </div>
          <div className="service-grid">
            {services.map((s, i) => (
              <article
                className="service-card"
                key={s.id}
                data-reveal
                style={{ "--delay": `${i * 100}ms` } as React.CSSProperties}
              >
                <a
                  href="#reservas"
                  onClick={() => setSelected(s.id)}
                  className="service-photo"
                  aria-label={`Reservar ${s.name}`}
                >
                  <Image
                    src={s.image}
                    fill
                    sizes="(max-width: 700px) 90vw, 33vw"
                    alt={
                      s.name === "Ritual de barba"
                        ? "Cuidado y acabado profesional en barbería"
                        : "Trabajo de corte de cabello en el estudio"
                    }
                    loading="lazy"
                  />
                  <span className="service-tag">{s.tag}</span>
                  <span className="service-plus">
                    <Plus size={20} />
                  </span>
                </a>
                <div className="service-title">
                  <h3>{s.name}</h3>
                  <span>${s.price}</span>
                </div>
                <p>{s.description}</p>
                <div className="service-meta">
                  <span>
                    <Clock size={13} />
                    {s.duration} min
                  </span>
                  <button
                    onClick={() => {
                      setSelected(s.id);
                      document
                        .getElementById("reservas")
                        ?.scrollIntoView({
                          behavior: window.matchMedia(
                            "(prefers-reduced-motion: reduce)",
                          ).matches
                            ? "instant"
                            : "smooth",
                        });
                    }}
                  >
                    Elegir ritual
                  </button>
                </div>
              </article>
            ))}
          </div>
          <p className="sample-note">
            Servicios y precios de muestra · sujetos a confirmación del estudio.
          </p>
        </section>
        <section id="galeria" className="studio">
          <div className="studio-photo" data-reveal>
            <Image
              src="/images/cut.jpg"
              fill
              sizes="(max-width: 800px) 100vw, 55vw"
              alt="Herramientas y técnica de barbería profesional"
            />
            <div className="photo-caption">EL ARTE ESTÁ EN LOS DETALLES.</div>
          </div>
          <div className="studio-copy" data-reveal>
            <p className="eyebrow">EL ESTUDIO</p>
            <h2>
              Aquí, el tiempo
              <br />
              es <em>para ti.</em>
            </h2>
            <p>
              Deja el ruido afuera. Toma asiento. Disfruta de un cuidado que
              empieza mucho antes del primer corte.
            </p>
            <p className="muted">
              Un ambiente sobrio, una conversación y la atención que mereces.
              Así entendemos la experiencia Jaguar.
            </p>
            <a className="text-link" href="#reservas">
              Haz espacio para tu ritual <Plus size={16} />
            </a>
            <span className="studio-word">JAGUAR®</span>
          </div>
        </section>
        <section id="profesionales" className="team section-shell">
          <div className="section-heading" data-reveal>
            <div>
              <p className="eyebrow">LAS MANOS DETRÁS DEL ESTILO</p>
              <h2>
                Técnica que se nota.
                <br />
                Cuidado que <em>se siente.</em>
              </h2>
            </div>
            <p>
              Personas que escuchan.
              <br />
              Profesionales que cuidan.
            </p>
          </div>
          <div className="team-grid">
            <div className="team-image" data-reveal>
              <Image
                src="/images/hero.jpg"
                fill
                sizes="(max-width: 700px) 100vw, 55vw"
                alt="Profesional trabajando cuidadosamente un corte de cabello"
              />
            </div>
            <div className="team-details" data-reveal>
              <Scissors size={30} strokeWidth={1} />
              <h3>Tu estilo, en buenas manos.</h3>
              <p>
                Elige a tu profesional en la reserva y encuentra el acabado que
                va contigo.
              </p>
              <div className="expertise">
                <span>Corte & styling</span>
                <Check size={17} />
              </div>
              <div className="expertise">
                <span>Barba & precisión</span>
                <Check size={17} />
              </div>
              <p className="sample-note">
                Los perfiles del equipo se publicarán al configurar la agenda.
              </p>
              <Button asChild variant="outline">
                <a href="#reservas">Elegir profesional</a>
              </Button>
            </div>
          </div>
        </section>
        <section id="fidelidad" className="loyalty section-shell">
          <div data-reveal>
            <p className="eyebrow">VOLVER TIENE SU RECOMPENSA</p>
            <h2>
              Tu lugar.
              <br />
              Tu ritual. <br />
              <em>Tu sociedad.</em>
            </h2>
            <p>
              Cada visita completada suma. Un programa sencillo para agradecer
              que sigas eligiendo Jaguar.
            </p>
          </div>
          <div className="loyalty-card" data-reveal>
            <div className="card-top">
              <span>
                JAGUAR<sup>®</sup>
                <small>SOCIETY STUDIO</small>
              </span>
              <Image src="/brand/symbol.webp" width={240} height={342} alt="" />
            </div>
            <span className="eyebrow">TU CONSTANCIA DEJA HUELLA</span>
            <div className="stamps" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <span className={i < 3 ? "filled" : ""} key={i}>
                  {i < 3 ? <Check size={18} /> : <Plus size={15} />}
                </span>
              ))}
            </div>
            <div className="progress-track">
              <div />
            </div>
            <div className="loyalty-caption">
              <span>Un paso más cerca de tu recompensa.</span>
              <span>3 / 5</span>
            </div>
            <p className="sample-note">
              Ejemplo visual del programa. Los puntos y las recompensas se
              definirán con el estudio. Consulta tu saldo directamente con el
              equipo.
            </p>
          </div>
        </section>
        <section id="reservas" className="booking section-shell">
          <div className="booking-intro" data-reveal>
            <p className="eyebrow">HAZ TIEMPO PARA TI</p>
            <h2>
              Tu próximo <br />
              ritual empieza <br />
              <em>aquí.</em>
            </h2>
            <p>
              Elige tu servicio, encuentra tu momento.
              <br />
              Nosotros cuidamos los detalles.
            </p>
            <div className="booking-detail">
              <Clock size={18} />
              <span>Una reserva en pocos pasos</span>
            </div>
            <div className="booking-detail">
              <Scissors size={18} />
              <span>Atención dedicada a tu estilo</span>
            </div>
          </div>
          <BookingForm key={selected} initialService={selected} />
        </section>
        <section id="contacto" className="contact section-shell" data-reveal>
          <div>
            <p className="eyebrow">NOS VEMOS EN EL ESTUDIO</p>
            <h2>
              Encuentra
              <br />
              tu <em>espacio.</em>
            </h2>
          </div>
          <div className="contact-info">
            <div>
              <MapPin size={21} />
              <h3>Visítanos</h3>
              <p>{business.address}</p>
            </div>
            <div>
              <Clock size={21} />
              <h3>Horario de atención</h3>
              <p>{business.hours}</p>
              <small>Horario inicial de referencia.</small>
            </div>
            <div>
              <MessageCircle size={21} />
              <h3>Hablemos</h3>
              {business.phone ? (
                <a href={`https://wa.me/${business.phone.replace(/\D/g, "")}`}>
                  Escríbenos por WhatsApp
                </a>
              ) : (
                <p>Contacto próximamente</p>
              )}
              {business.email && (
                <a href={`mailto:${business.email}`}>{business.email}</a>
              )}
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="footer-top" data-reveal>
          <a href="#inicio" className="footer-brand">
            <Image
              src="/brand/wordmark.webp"
              width={600}
              height={166}
              alt="Jaguar Society Studio"
            />
          </a>
          <span>
            ESTILO CON CARÁCTER.
            <br />
            CUIDADO CON INTENCIÓN.
          </span>
          {business.instagram && (
            <a
              href={business.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram de Jaguar"
            >
              <Instagram size={22} />
            </a>
          )}
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Jaguar Society Studio</span>
          <a href="/admin/login">Acceso administrativo</a>
          <a href="#inicio">Volver al inicio</a>
        </div>
      </footer>
      <a
        className={`back-top ${scrolled ? "shown" : ""}`}
        href="#inicio"
        aria-label="Volver arriba"
        tabIndex={scrolled ? 0 : -1}
      >
        <ChevronUp size={20} />
      </a>
    </>
  );
}
