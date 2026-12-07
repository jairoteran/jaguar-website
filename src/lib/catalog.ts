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
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || "Dirección por confirmar",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  mapQuery: process.env.NEXT_PUBLIC_MAP_QUERY || "",
  hours: "Lunes a sábado · 10:00–19:00",
};
