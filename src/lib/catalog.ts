import { schedule } from "./schedule";

// Selección pública de /catalogo. Conservamos los identificadores de las citas locales.
export const services = [
  {
    id: "corte",
    portalId: 2,
    name: "Corte Jaguar",
    description:
      "Un corte adaptado a tu estilo y a la forma en que llevas el cabello.",
    benefits: ["Asesoría de imagen", "Lavado o bebida de cortesía"],
    duration: 45,
    price: 10,
    image: "/images/jaguar-editorial.webp",
    tag: "TU ESTILO, TU FIRMA",
  },
  {
    id: "signature",
    portalId: 3,
    name: "Corte Signature",
    description: "Definición y equilibrio para el cabello y el rostro.",
    benefits: ["Asesoría de imagen", "Bebida de cortesía"],
    duration: 40,
    price: 15,
    image: "/images/hero.jpg",
    tag: "EL DETALLE LO CAMBIA TODO",
  },
  {
    id: "completo",
    portalId: 4,
    name: "Experiencia Jaguar VIP",
    description: "Un ritual completo de barbería y cuidado facial.",
    benefits: ["Asesoría de imagen", "Mascarilla facial", "Bebida premium"],
    duration: 45,
    price: 16,
    image: "/images/cut.jpg",
    tag: "EL RITUAL COMPLETO",
  },
  {
    id: "mechas",
    portalId: 7,
    name: "Mechas",
    description: "Mechas para dar luz y contraste a tu cabello.",
    benefits: ["Asesoría de imagen", "Incluye Experiencia Jaguar VIP"],
    duration: 60,
    price: 50,
    image: "/images/jaguar-barber-chair.webp",
    tag: "COLOR Y CONTRASTE",
  },
  {
    id: "ondulacion",
    portalId: 13,
    name: "Ondulación",
    description: "Ondas para dar textura y movimiento a tu cabello.",
    benefits: ["Asesoría de imagen", "Incluye Experiencia Jaguar VIP"],
    duration: 180,
    price: 45,
    image: "/images/jaguar-editorial.webp",
    tag: "TEXTURA Y MOVIMIENTO",
  },
];
export const professionals = [
  {
    id: "profesional-1",
    name: "Profesional Jaguar 01",
    specialty: "Corte & styling",
  },
  {
    id: "profesional-2",
    name: "Profesional Jaguar 02",
    specialty: "Barba & precisión",
  },
];
export const business = {
  address:
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ||
    "Av. Los Guaytambos 1667 y Frambuesas",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "+593 98 463 3954",
  email:
    process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "jaguarsocietystudio@gmail.com",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  mapQuery: process.env.NEXT_PUBLIC_MAP_QUERY || "-1.2462612,-78.64021",
  mapUrl:
    process.env.NEXT_PUBLIC_MAP_URL ||
    "https://maps.app.goo.gl/WmgNDCwkuwZFPn6Q6",
  hours: schedule.hours
    .map((period) => `${period.label} · ${period.display}`)
    .join(" / "),
  openingHours: schedule.hours,
};
