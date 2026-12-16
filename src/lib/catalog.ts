import { schedule } from "./schedule";

export const services = [
  {
    id: "corte",
    name: "Corte Jaguar",
    description:
      "Corte con asesoramiento para encontrar tu estilo. Incluye una bebida de cortesía.",
    duration: 30,
    price: 10,
    image: "/images/cut.jpg",
    tag: "TU ESTILO, TU FIRMA",
  },
  {
    id: "signature",
    name: "Corte Signature",
    description:
      "Corte, diseño y perfilado de barba y cejas, con asesoría y bebida VIP.",
    duration: 30,
    price: 13,
    image: "/images/hero.jpg",
    tag: "EL DETALLE LO CAMBIA TODO",
  },
  {
    id: "completo",
    name: "Experiencia Jaguar VIP",
    description:
      "Corte, diseño de barba y cejas, limpieza facial y asesoría completa y personalizada. Incluye bebida premium.",
    duration: 45,
    price: 16,
    image: "/images/cut.jpg",
    tag: "EL RITUAL COMPLETO",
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
